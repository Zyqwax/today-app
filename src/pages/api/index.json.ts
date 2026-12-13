import type { APIRoute } from 'astro';
import { getIndex } from '../../lib/data';
import { getTodayDateForZone, isRouteLocale, LOCALE_MAP } from '../../lib/i18n';

export const GET: APIRoute = async ({ url }) => {
  const locParam = url.searchParams.get('locale')?.toLowerCase();
  const timeZone = isRouteLocale(locParam) ? LOCALE_MAP[locParam].timeZone : 'UTC';
  const index = await getIndex(getTodayDateForZone(timeZone));
  if (!index) {
    return new Response(JSON.stringify({ error: 'Index unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return new Response(JSON.stringify(index), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
