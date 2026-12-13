import type { APIRoute } from 'astro';
import { getIndex } from '../../lib/data';

export const GET: APIRoute = async () => {
  const index = await getIndex();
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
