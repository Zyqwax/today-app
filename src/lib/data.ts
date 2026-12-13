import type { DataLocale, RegionCode } from './i18n';

export interface OnThisDayEvent {
  year: number;
  text: Record<DataLocale, string>;
  sourceUrl: string;
}

export interface OnThisDayPerson {
  year: number;
  name: string;
  note: Record<DataLocale, string>;
  sourceUrl: string;
}

export interface SharedDay {
  date: string;
  status: 'draft' | 'reviewed';
  generatedBy: string;
  onThisDay: {
    events: OnThisDayEvent[];
    births: OnThisDayPerson[];
    deaths: OnThisDayPerson[];
  };
  scienceFact: {
    category: string;
    sourceName: string;
    sourceUrl: string;
    text: Record<
      DataLocale,
      {
        title: string;
        summary: string;
        whyItMatters: string;
      }
    >;
  };
  geography: {
    countryCode: string;
    coordinates: { lat: number; lng: number };
    sourceUrl: string;
    text: Record<
      DataLocale,
      {
        place: string;
        region: string;
        summary: string;
        funFact: string;
      }
    >;
  };
}

export interface LocaleDay {
  date: string;
  locale: DataLocale;
  word: {
    term: string;
    pronunciation: string;
    partOfSpeech: string;
    definition: string;
    example: string;
    origin: string;
    sourceUrl: string;
  };
  idiom: {
    expression: string;
    meaning: string;
    example: string;
    origin: string;
    equivalentInOtherLang?: string;
    sourceUrl: string;
  };
  proverb: {
    text: string;
    meaning: string;
    usage: string;
    equivalentInOtherLang?: string;
    sourceUrl: string;
  };
  quote: {
    text: string;
    author: string;
    authorNote: string;
    sourceUrl: string;
  };
  etymology: {
    word: string;
    rootLanguage: string;
    chain: string[];
    explanation: string;
    sourceUrl: string;
  };
  quiz: {
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  };
  puzzle: {
    type: 'math' | 'logic';
    title: string;
    prompt: string;
    hints: string[];
    answer: string;
    acceptedAnswers: string[];
    explanation: string;
  };
  wordGame: {
    answer: string;
    hint: string;
  };
}

export interface HolidayEntry {
  date: string;
  region: RegionCode;
  name: { tr: string; en: string };
  type: 'public' | 'religious' | 'observance';
  note: { tr: string; en: string };
}

export interface IndexEntryLocale {
  word: string;
  idiom: string;
  proverb: string;
  quoteAuthor: string;
  geography: string;
  scienceTitle: string;
  keywords: string[];
}

export interface IndexData {
  generatedAt: string;
  latestDate: string;
  dates: string[];
  entries: Array<{
    date: string;
    locales: Record<DataLocale, IndexEntryLocale>;
  }>;
}

export interface DayEdition {
  date: string;
  shared: SharedDay;
  localized: LocaleDay;
  todayHolidays: HolidayEntry[];
  upcomingHoliday: HolidayEntry | null;
  prevDate: string | null;
  nextDate: string | null;
}

interface CacheBucket<T> {
  value: T;
  expiresAt: number;
}

const DEFAULT_REMOTE_DATA_BASE_URL =
  'https://raw.githubusercontent.com/Zyqwax/today-data/main';

function getEnvVar(name: string): string | undefined {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv && typeof metaEnv[name] === 'string' && metaEnv[name]) {
    return metaEnv[name];
  }
  const procEnv = (
    globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  return procEnv?.[name];
}

const cache = new Map<string, CacheBucket<unknown>>();
const isProd =
  getEnvVar('NODE_ENV') === 'production' ||
  Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);
const CACHE_TTL_MS = isProd ? 3_600_000 : 10_000;

async function readLocalJson<T>(relativePath: string): Promise<T | null> {
  try {
    const [{ default: fs }, { default: fsSync }, { default: path }] = await Promise.all([
      import('node:fs/promises'),
      import('node:fs'),
      import('node:path'),
    ]);
    const cwd =
      (globalThis as unknown as { process?: { cwd?: () => string } }).process?.cwd?.() ?? '.';
    const candidates = [
      getEnvVar('DATA_LOCAL_PATH'),
      path.resolve(cwd, '../today-data'),
      path.resolve(cwd, '../../today-data'),
      '/home/zyqwax/Projects/today/today-data',
    ].filter(Boolean) as string[];

    let localRoot: string | null = null;
    for (const dir of candidates) {
      if (fsSync.existsSync(path.join(dir, 'index.json'))) {
        localRoot = dir;
        break;
      }
    }
    if (!localRoot) return null;

    const raw = await fs.readFile(path.join(localRoot, relativePath), 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function fetchRemoteJson<T>(baseUrl: string, relativePath: string): Promise<T | null> {
  try {
    const cleanBase = baseUrl.replace(/\/$/, '');
    const res = await fetch(`${cleanBase}/${relativePath}`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchJson<T>(relativePath: string): Promise<T | null> {
  const now = Date.now();
  const cached = cache.get(relativePath) as CacheBucket<T> | undefined;
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const explicitBaseUrl = getEnvVar('DATA_BASE_URL');
  if (explicitBaseUrl) {
    const remote = await fetchRemoteJson<T>(explicitBaseUrl, relativePath);
    if (remote) {
      cache.set(relativePath, { value: remote, expiresAt: now + CACHE_TTL_MS });
      return remote;
    }
  }

  const localData = await readLocalJson<T>(relativePath);
  if (localData) {
    cache.set(relativePath, { value: localData, expiresAt: now + CACHE_TTL_MS });
    return localData;
  }

  const fallbackRemote = await fetchRemoteJson<T>(DEFAULT_REMOTE_DATA_BASE_URL, relativePath);
  if (fallbackRemote) {
    cache.set(relativePath, { value: fallbackRemote, expiresAt: now + CACHE_TTL_MS });
    return fallbackRemote;
  }

  return null;
}

/**
 * Filters index entries and dates to those on or before maxDate (YYYY-MM-DD).
 */
export function filterIndexUpTo(index: IndexData, maxDate: string): IndexData {
  const dates = index.dates.filter((d) => d <= maxDate);
  const entries = index.entries.filter((e) => e.date <= maxDate);
  return {
    ...index,
    latestDate: dates[0] ?? '',
    dates,
    entries,
  };
}

export async function getIndex(maxDate?: string): Promise<IndexData | null> {
  const raw = await fetchJson<IndexData>('index.json');
  if (!raw) return null;
  return maxDate ? filterIndexUpTo(raw, maxDate) : raw;
}

export async function getHolidaysForYear(year: number): Promise<HolidayEntry[]> {
  const data = await fetchJson<{ year: number; holidays: HolidayEntry[] }>(
    `holidays/${year}.json`
  );
  return data?.holidays ?? [];
}

export async function getDayEdition(
  date: string,
  locale: DataLocale,
  region: RegionCode,
  maxDate?: string
): Promise<DayEdition | null> {
  if (maxDate && date > maxDate) {
    return null;
  }

  const year = date.slice(0, 4);
  const [shared, localized, index, holidays] = await Promise.all([
    fetchJson<SharedDay>(`days/${year}/${date}/shared.json`),
    fetchJson<LocaleDay>(`days/${year}/${date}/${locale}.json`),
    getIndex(maxDate),
    getHolidaysForYear(Number(year)),
  ]);

  if (!shared || !localized) {
    return null;
  }

  const dates = index?.dates ?? [];
  const idx = dates.indexOf(date);
  // index.dates is sorted descending (newest first)
  const prevDate = idx >= 0 && idx + 1 < dates.length ? dates[idx + 1] : null;
  const nextDate = idx > 0 ? dates[idx - 1] : null;

  const regional = holidays
    .filter((h) => h.region === region)
    .sort((a, b) => a.date.localeCompare(b.date));

  const todayHolidays = regional.filter((h) => h.date === date);
  const upcomingHoliday = regional.find((h) => h.date > date) ?? null;

  return {
    date,
    shared,
    localized,
    todayHolidays,
    upcomingHoliday,
    prevDate,
    nextDate,
  };
}
