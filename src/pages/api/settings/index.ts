import type { APIRoute } from 'astro';
import { getDb, siteSettings } from '@/db';
import { eq } from 'drizzle-orm';
import { isAuthenticated } from '@/lib/auth';

export const prerender = false;

// GET site settings
export const GET: APIRoute = async ({ locals }) => {
  try {
    const db = getDb(locals.runtime?.env?.DB);
    const list = await db.select().from(siteSettings);
    const settingsMap: Record<string, { ru: string; en: string }> = {};
    for (const item of list) {
      settingsMap[item.key] = { ru: item.valueRu, en: item.valueEn };
    }
    return new Response(JSON.stringify({ settings: settingsMap, raw: list }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

// PUT update site settings (Admin only)
export const PUT: APIRoute = async ({ request, cookies, locals }) => {
  const isAuth = await isAuthenticated(cookies);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { key, valueRu, valueEn } = body;

    if (!key) {
      return new Response(JSON.stringify({ error: 'Setting key is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const db = getDb(locals.runtime?.env?.DB);
    const existing = await db.select().from(siteSettings).where(eq(siteSettings.key, key)).limit(1);

    if (existing.length > 0) {
      await db.update(siteSettings).set({
        valueRu: valueRu !== undefined ? valueRu : existing[0].valueRu,
        valueEn: valueEn !== undefined ? valueEn : existing[0].valueEn,
        updatedAt: new Date().toISOString(),
      }).where(eq(siteSettings.key, key));
    } else {
      await db.insert(siteSettings).values({
        key,
        valueRu: valueRu || '',
        valueEn: valueEn || '',
        updatedAt: new Date().toISOString(),
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
