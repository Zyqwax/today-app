import type { APIRoute } from 'astro';
import { getDayEdition } from '../../lib/data';
import { getTodayDateForZone, LOCALE_MAP, type DataLocale, type RegionCode } from '../../lib/i18n';

// shortcut: SVG OG image endpoint avoids WASM/font bundling locally; swap to satori+resvg PNG before public social launch since X/WhatsApp crawlers prefer PNG/JPEG.

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function splitTwoLines(text: string, maxCharsPerLine: number): [string, string] {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxCharsPerLine) return [clean, ''];
  const words = clean.split(' ');
  let line1 = '';
  let line2 = '';
  let onSecond = false;

  for (const word of words) {
    if (!onSecond) {
      const next = line1 ? `${line1} ${word}` : word;
      if (next.length <= maxCharsPerLine) {
        line1 = next;
      } else {
        onSecond = true;
        line2 = word;
      }
    } else {
      const next = line2 ? `${line2} ${word}` : word;
      if (next.length <= maxCharsPerLine - 3) {
        line2 = next;
      } else {
        line2 = `${line2}...`;
        break;
      }
    }
  }
  return [line1, line2];
}

export const GET: APIRoute = async ({ url }) => {
  const date = url.searchParams.get('date') ?? '2026-12-12';
  const rawLocale = url.searchParams.get('locale') ?? 'tr-TR';
  const locale: DataLocale =
    rawLocale === 'en-US' || rawLocale === 'en-GB' ? rawLocale : 'tr-TR';
  const region: RegionCode =
    locale === 'en-US' ? 'US' : locale === 'en-GB' ? 'GB' : 'TR';

  const timeZone =
    locale === 'en-US'
      ? LOCALE_MAP['en-us'].timeZone
      : locale === 'en-GB'
        ? LOCALE_MAP['en-gb'].timeZone
        : LOCALE_MAP.tr.timeZone;
  const edition = await getDayEdition(date, locale, region, getTodayDateForZone(timeZone));
  const brand = locale === 'tr-TR' ? 'Bugün' : 'Today';
  const rubric = locale === 'tr-TR' ? 'Günün sözcüğü' : 'Word of the day';
  const editionLabel = locale === 'tr-TR' ? 'Günlük Sayı' : 'Daily Edition';
  const word = edition?.localized.word.term ?? brand;
  const def = edition?.localized.word.definition ?? '';
  const [defLine1, defLine2] = splitTwoLines(def, 58);
  const dayNum = date.slice(-2);
  const wordSize = word.length > 22 ? 52 : word.length > 14 ? 64 : 76;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F4F5F7"/>
  <!-- Exposed 1.5px Swiss architectural datum lines -->
  <line x1="0" y1="148" x2="1200" y2="148" stroke="#0F1115" stroke-opacity="0.14" stroke-width="1.5"/>
  <line x1="236" y1="0" x2="236" y2="544" stroke="#0F1115" stroke-opacity="0.14" stroke-width="1.5"/>
  <line x1="0" y1="544" x2="1200" y2="544" stroke="#0F1115" stroke-opacity="0.14" stroke-width="1.5"/>

  <!-- Upper-left datum cell: monumental day numeral -->
  <text x="118" y="108" text-anchor="middle" font-family="'Newsreader', Georgia, serif" font-size="92" font-weight="500" fill="#0F1115">${escapeXml(dayNum)}</text>

  <!-- Upper-right cell: date metadata + brand wordmark -->
  <text x="284" y="72" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="22" font-weight="500" fill="#0F1115">${escapeXml(date)}</text>
  <text x="284" y="106" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="18" fill="#68707D">${escapeXml(locale)}</text>
  <rect x="1028" y="60" width="12" height="12" fill="#0047CC"/>
  <text x="1054" y="74" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="24" font-weight="500" fill="#0F1115">${escapeXml(brand)}</text>

  <!-- Left column: Signal Cobalt datum square + rubric -->
  <rect x="48" y="206" width="14" height="14" fill="#0047CC"/>
  <text x="48" y="256" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="18" font-weight="500" fill="#68707D">${escapeXml(rubric)}</text>

  <!-- Main right stage: Headword + definition -->
  <text x="284" y="286" font-family="'Newsreader', Georgia, serif" font-size="${wordSize}" font-weight="500" fill="#0F1115">${escapeXml(word)}</text>
  <line x1="236" y1="334" x2="1200" y2="334" stroke="#0F1115" stroke-opacity="0.14" stroke-width="1.5"/>
  <text x="284" y="396" font-family="'Newsreader', Georgia, serif" font-size="28" fill="#454B54">${escapeXml(defLine1)}</text>
  ${defLine2 ? `<text x="284" y="438" font-family="'Newsreader', Georgia, serif" font-size="28" fill="#454B54">${escapeXml(defLine2)}</text>` : ''}

  <!-- Bottom Swiss colophon band -->
  <text x="48" y="596" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="20" font-weight="500" fill="#68707D">${escapeXml(brand)} · ${escapeXml(editionLabel)} · today.zyqwax.com</text>
  <text x="1152" y="596" text-anchor="end" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="20" font-weight="500" fill="#0047CC">${escapeXml(date)}</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
