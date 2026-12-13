import {
  formatEditorialDate,
  LOCALE_MAP,
  ROUTE_LOCALES,
  SITE_URL,
  type RouteLocale,
} from './i18n.ts';
import type { DayEdition } from './data.ts';

export interface HreflangEntry {
  hreflang: string;
  href: string;
}

export interface SeoMetadata {
  title: string;
  description: string;
  keywords: string;
  ogType: 'website' | 'article';
  noindex: boolean;
  jsonLd: Record<string, unknown>;
}

function normalizeSuffix(pagePathSuffix?: string): string {
  const cleaned = pagePathSuffix?.replace(/^\/+/, '') ?? '';
  return cleaned ? `/${cleaned}` : '/';
}

export function buildCanonicalUrl(locale: RouteLocale, pagePathSuffix?: string): string {
  return `${SITE_URL}/${locale}${normalizeSuffix(pagePathSuffix)}`;
}

export function buildHreflangs(pagePathSuffix?: string): HreflangEntry[] {
  const suffix = normalizeSuffix(pagePathSuffix);
  const entries: HreflangEntry[] = ROUTE_LOCALES.map((loc) => ({
    hreflang: LOCALE_MAP[loc].langAttr,
    href: `${SITE_URL}/${loc}${suffix}`,
  }));
  entries.push({
    hreflang: 'x-default',
    href: `${SITE_URL}/en-us${suffix}`,
  });
  return entries;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildEditionSeo(params: {
  locale: RouteLocale;
  date: string;
  edition: DayEdition | null;
  isDatedPermalink?: boolean;
}): SeoMetadata {
  const { locale, date, edition, isDatedPermalink = false } = params;
  const cfg = LOCALE_MAP[locale];
  const formatted = formatEditorialDate(date, cfg);
  const isTr = locale === 'tr';

  const parts = date.split('-');
  const suffix = isDatedPermalink && parts.length === 3
    ? `${parts[0]}/${parts[1]}/${parts[2]}/`
    : undefined;
  const canonicalUrl = buildCanonicalUrl(locale, suffix);
  const ogImageUrl = edition
    ? `${SITE_URL}/api/og.svg?date=${encodeURIComponent(edition.date)}&locale=${encodeURIComponent(cfg.dataLocale)}`
    : `${SITE_URL}/icons/og-default.png`;

  const monthLower = formatted.monthName.toLocaleLowerCase(cfg.dataLocale);
  const baseKeywords = isTr
    ? [
        'günün kelimesi',
        'tarihte bugün',
        'tarihte bugün ne oldu',
        `${formatted.dayRaw} ${monthLower} tarihte bugün`,
        'günün sözü',
        'günün deyimi',
        'günün atasözü',
        'etimoloji',
        'günlük bulmaca',
        'kelime oyunu',
      ]
    : [
        'word of the day',
        'on this day',
        'on this day in history',
        'what happened today in history',
        `${monthLower} ${formatted.dayRaw} in history`,
        'daily quote',
        'idiom of the day',
        'etymology',
        'daily word game',
      ];

  let title: string;
  let description: string;

  if (edition) {
    const word = edition.localized.word.term;
    const shortDef = truncateText(edition.localized.word.definition, 95);
    const firstEventYear = edition.shared.onThisDay.events[0]?.year;

    if (isTr) {
      title = `${formatted.full}: Günün Kelimesi (${word}) ve Tarihte Bugün Ne Oldu? | Bugün`;
      const historyFragment = firstEventYear
        ? `tarihte bugün ne oldu (${firstEventYear})`
        : 'tarihte bugün';
      description = `${formatted.full} — Günün kelimesi "${word}" (${shortDef}), ${historyFragment}, günün sözü, deyimi, atasözü, bilim ve günlük kelime oyunu.`;
    } else {
      title = `${formatted.full}: Word of the Day (${word}) & On This Day in History | Today`;
      const historyFragment = firstEventYear
        ? `on this day in history (${firstEventYear})`
        : 'on this day in history';
      description = `${formatted.full} — Word of the day "${word}" (${shortDef}), ${historyFragment}, daily quote, idiom, etymology, science fact and daily word puzzle.`;
    }
    baseKeywords.push(word);
  } else if (isTr) {
    title = 'Bugün — Günün Kelimesi, Tarihte Bugün Ne Oldu ve Günlük Bulmaca';
    description = cfg.brandSubtitle;
  } else {
    title = 'Today — Word of the Day, On This Day in History & Daily Puzzles';
    description = cfg.brandSubtitle;
  }

  const websiteNode = {
    '@type': 'WebSite',
    name: cfg.brandName,
    alternateName: isTr ? 'Today' : 'Bugün',
    url: buildCanonicalUrl(locale),
    inLanguage: cfg.langAttr,
  };

  const graph: Record<string, unknown>[] = [websiteNode];

  if (edition) {
    graph.push(
      {
        '@type': 'Article',
        headline: title,
        description,
        datePublished: edition.date,
        dateModified: edition.date,
        inLanguage: cfg.langAttr,
        mainEntityOfPage: canonicalUrl,
        image: ogImageUrl,
        author: {
          '@type': 'Organization',
          name: cfg.brandName,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: cfg.brandName,
          url: SITE_URL,
        },
      },
      {
        '@type': 'DefinedTerm',
        name: edition.localized.word.term,
        description: edition.localized.word.definition,
        inDefinedTermSet: canonicalUrl,
      }
    );
  }

  return {
    title,
    description,
    keywords: baseKeywords.join(', '),
    ogType: edition ? 'article' : 'website',
    noindex: false,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': graph,
    },
  };
}

export function buildStaticPageSeo(
  locale: RouteLocale,
  page: 'archive' | 'favorites'
): SeoMetadata {
  const cfg = LOCALE_MAP[locale];
  const isTr = locale === 'tr';
  const suffix = `${page}/`;
  const canonicalUrl = buildCanonicalUrl(locale, suffix);

  let title: string;
  let description: string;
  let keywords: string;

  if (page === 'archive') {
    if (isTr) {
      title = 'Arşiv — Günün Kelimesi ve Tarihte Bugün Sayıları | Bugün';
      description =
        'Bugün arşivi: tüm tarihlerde günün kelimesi, tarihte bugün ne oldu, günün sözü, deyimler, atasözleri ve günlük bulmacalar.';
      keywords =
        'günün kelimesi arşivi, tarihte bugün arşivi, tarihte bugün ne oldu, günün sözü arşivi, günlük almanak';
    } else {
      title = 'Archive — Word of the Day & On This Day Editions | Today';
      description =
        'Browse past editions of Today: word of the day, on this day in history, daily quotes, idioms, etymology, science and puzzles.';
      keywords =
        'word of the day archive, on this day in history archive, daily quote archive, daily almanac';
    }
  } else if (isTr) {
    title = 'Kaydedilenler | Bugün';
    description =
      'Bugün üzerinde kaydettiğiniz günün kelimeleri, sözleri, deyimleri ve bilim notları.';
    keywords = 'kaydedilenler, günün kelimesi, tarihte bugün';
  } else {
    title = 'Saved | Today';
    description = 'Words, quotes, idioms, and science notes you saved on Today.';
    keywords = 'saved items, word of the day, on this day';
  }

  return {
    title,
    description,
    keywords,
    ogType: 'website',
    noindex: page === 'favorites',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          inLanguage: cfg.langAttr,
          isPartOf: {
            '@type': 'WebSite',
            name: cfg.brandName,
            url: buildCanonicalUrl(locale),
          },
        },
      ],
    },
  };
}
