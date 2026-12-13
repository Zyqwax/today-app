/**
 * Pure astronomical & calendar helpers (zero dependencies).
 * Computes approximate lunar phase from a known new-moon epoch (Jan 6, 2000 18:14 UTC).
 */

const SYNODIC_MONTH = 29.53058867;
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0);

export interface MoonInfo {
  phase: number; // 0..1 (0 = new, 0.5 = full)
  illumination: number; // 0..100 integer percent
  ageDays: number;
  nameTr: string;
  nameEn: string;
}

export function getMoonInfo(dateStr: string): MoonInfo {
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetUtc = Date.UTC(y, m - 1, d, 12, 0, 0);
  const daysSince = (targetUtc - KNOWN_NEW_MOON_UTC) / 86_400_000;
  const cycles = daysSince / SYNODIC_MONTH;
  const phase = ((cycles % 1) + 1) % 1;
  const illumination = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);
  const ageDays = Number((phase * SYNODIC_MONTH).toFixed(1));

  let nameTr = 'Yeni Ay';
  let nameEn = 'New Moon';

  if (phase < 0.03 || phase >= 0.97) {
    nameTr = 'Yeni Ay';
    nameEn = 'New Moon';
  } else if (phase < 0.22) {
    nameTr = 'Hilal';
    nameEn = 'Waxing Crescent';
  } else if (phase < 0.28) {
    nameTr = 'İlk Dördün';
    nameEn = 'First Quarter';
  } else if (phase < 0.47) {
    nameTr = 'Şişkin Ay';
    nameEn = 'Waxing Gibbous';
  } else if (phase < 0.53) {
    nameTr = 'Dolunay';
    nameEn = 'Full Moon';
  } else if (phase < 0.72) {
    nameTr = 'Azalan Şişkin Ay';
    nameEn = 'Waning Gibbous';
  } else if (phase < 0.78) {
    nameTr = 'Son Dördün';
    nameEn = 'Last Quarter';
  } else {
    nameTr = 'Azalan Hilal';
    nameEn = 'Waning Crescent';
  }

  return { phase, illumination, ageDays, nameTr, nameEn };
}

export function getYearProgress(dateStr: string): {
  dayOfYear: number;
  daysInYear: number;
  percent: number;
  orbitAngleDeg: number;
  nextSolarEventTr: string;
  nextSolarEventEn: string;
} {
  const [y, m, d] = dateStr.split('-').map(Number);
  const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const daysInYear = isLeap ? 366 : 365;
  const utc = Date.UTC(y, m - 1, d, 12, 0, 0);
  const dayOfYear = Math.floor((utc - Date.UTC(y, 0, 0)) / 86_400_000);
  const percent = Number(((dayOfYear / daysInYear) * 100).toFixed(1));
  const orbitAngleDeg = Number(((dayOfYear / daysInYear) * 360).toFixed(1));

  // Approximate cardinal astronomical dates for the year
  const events = [
    { utc: Date.UTC(y, 2, 20, 12), tr: 'İlkbahar ekinoksu', en: 'Vernal equinox' },
    { utc: Date.UTC(y, 5, 21, 12), tr: 'Yaz gündönümü', en: 'Summer solstice' },
    { utc: Date.UTC(y, 8, 22, 12), tr: 'Sonbahar ekinoksu', en: 'Autumnal equinox' },
    { utc: Date.UTC(y, 11, 21, 12), tr: 'Kış gündönümü', en: 'Winter solstice' },
    { utc: Date.UTC(y + 1, 2, 20, 12), tr: 'İlkbahar ekinoksu', en: 'Vernal equinox' },
  ];

  const upcoming = events.find((ev) => ev.utc >= utc) ?? events[events.length - 1];
  const diffDays = Math.round((upcoming.utc - utc) / 86_400_000);
  const nextSolarEventTr =
    diffDays === 0 ? `Bugün: ${upcoming.tr}` : `${upcoming.tr} · ${diffDays} gün`;
  const nextSolarEventEn =
    diffDays === 0 ? `Today: ${upcoming.en}` : `${upcoming.en} in ${diffDays}d`;

  return {
    dayOfYear,
    daysInYear,
    percent,
    orbitAngleDeg,
    nextSolarEventTr,
    nextSolarEventEn,
  };
}

/**
 * Generates an SVG path for the illuminated portion of a moon disk centered at (12, 12), r = 9.
 */
export function getMoonLitPath(phase: number): string {
  const r = 9;
  const cx = 12;
  const cy = 12;
  // waxing: right half lit; waning: left half lit
  const waxing = phase <= 0.5;
  // terminator x-radius varies from r (new/full) through 0 (quarter) to -r
  const cosVal = Math.cos(phase * 2 * Math.PI);
  const rx = Math.abs(cosVal) * r;
  const outerSweep = waxing ? 1 : 0;
  const innerSweep = waxing ? (cosVal > 0 ? 0 : 1) : cosVal > 0 ? 1 : 0;

  return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;
}

/**
 * Projects lat/lng to a 320x150 equirectangular cartographic canvas.
 */
export function projectEquirectangular(lat: number, lng: number, width = 320, height = 150) {
  const x = ((lng + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

/**
 * Turkish-friendly diacritic folding for forgiving archive search.
 */
export function foldSearchText(value: string, locale = 'tr-TR'): string {
  return value
    .toLocaleLowerCase(locale)
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}
