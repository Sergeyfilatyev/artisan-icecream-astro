import type { APIRoute } from 'astro';
import { getDb, siteSettings } from '../../../../db';
import { eq } from 'drizzle-orm';
import { searchNovaPoshtaCities, getNovaPoshtaWarehouses } from '../../../../lib/integrations/novaposhta';

export const prerender = false;

export const GET: APIRoute = async ({ request, locals }) => {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') || '';
  const cityRef = url.searchParams.get('cityRef') || '';

  try {
    const db = getDb(locals.runtime?.env?.DB);
    const settings = await db.select().from(siteSettings);
    const settingsMap: Record<string, string> = {};
    for (const s of settings) {
      settingsMap[s.key] = s.valueRu;
    }

    const apiKey = settingsMap['novaposhta_api_key'] || '';

    if (cityRef) {
      const warehouses = await getNovaPoshtaWarehouses(cityRef, apiKey);
      return new Response(JSON.stringify({ warehouses }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (q) {
      const cities = await searchNovaPoshtaCities(q, apiKey);
      return new Response(JSON.stringify({ cities }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ items: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
