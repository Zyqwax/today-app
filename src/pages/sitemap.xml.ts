import type { APIRoute } from 'astro';
import { filterIndexUpTo, getIndex } from '../lib/data';
import { getTodayDateForZone, LOCALE_MAP, parseDateParts, ROUTE_LOCALES } from '../lib/i18n';
import { buildCanonicalUrl, buildHreflangs } from '../lib/seo';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderUrlBlock(params: {
  loc: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly';
  priority: string;
  pagePathSuffix?: string;
}): string {
  const alternates = buildHreflangs(params.pagePathSuffix)
    .map(
      (alt) =>
        `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
    )
    .join('\n');

  const lastmodLine = params.lastmod ? `\n    <lastmod>${escapeXml(params.lastmod)}</lastmod>` : '';

  return `  <url>
    <loc>${escapeXml(params.loc)}</loc>${lastmodLine}
    <changefreq>${params.changefreq}</changefreq>
    <priority>${params.priority}</priority>
${alternates}
  </url>`;
}

export const GET: APIRoute = async () => {
  const index = await getIndex();
  const blocks: string[] = [];

  for (const locale of ROUTE_LOCALES) {
    const localeIndex = index
      ? filterIndexUpTo(index, getTodayDateForZone(LOCALE_MAP[locale].timeZone))
      : null;
    const latestDate = localeIndex?.latestDate || undefined;
    const dates = localeIndex?.dates ?? [];

    blocks.push(
      renderUrlBlock({
        loc: buildCanonicalUrl(locale),
        lastmod: latestDate,
        changefreq: 'daily',
        priority: '1.0',
      })
    );
    blocks.push(
      renderUrlBlock({
        loc: buildCanonicalUrl(locale, 'archive/'),
        lastmod: latestDate,
        changefreq: 'daily',
        priority: '0.8',
        pagePathSuffix: 'archive/',
      })
    );

    for (const date of dates) {
      const parts = parseDateParts(date);
      const suffix = `${parts.year}/${parts.month}/${parts.day}/`;
      blocks.push(
        renderUrlBlock({
          loc: buildCanonicalUrl(locale, suffix),
          lastmod: date,
          changefreq: 'weekly',
          priority: '0.7',
          pagePathSuffix: suffix,
        })
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${blocks.join('\n')}
</urlset>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
