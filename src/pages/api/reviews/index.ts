import type { APIRoute } from 'astro';
import { getDb, reviews } from '@/db';
import { asc } from 'drizzle-orm';
import { isAuthenticated } from '@/lib/auth';

export const prerender = false;

// GET all reviews
export const GET: APIRoute = async ({ locals }) => {
  try {
    const db = getDb(locals.runtime?.env?.DB);
    const list = await db.select().from(reviews).orderBy(asc(reviews.sortOrder), asc(reviews.id));
    return new Response(JSON.stringify({ reviews: list }), {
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

// POST create review (Admin only)
export const POST: APIRoute = async ({ request, cookies, locals }) => {
  const isAuth = await isAuthenticated(cookies);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const {
      authorRu,
      authorEn,
      roleRu,
      roleEn,
      textRu,
      textEn,
      flavorRu,
      flavorEn,
      avatar,
      rating,
      sortOrder,
    } = body;

    if (!authorRu || !authorEn || !textRu || !textEn) {
      return new Response(JSON.stringify({ error: 'Missing required review fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const db = getDb(locals.runtime?.env?.DB);
    const created = await db.insert(reviews).values({
      authorRu,
      authorEn,
      roleRu: roleRu || '',
      roleEn: roleEn || '',
      textRu,
      textEn,
      flavorRu: flavorRu || '',
      flavorEn: flavorEn || '',
      avatar: avatar || '👩‍💼',
      rating: Number(rating) || 5,
      sortOrder: Number(sortOrder) || 0,
      createdAt: new Date().toISOString(),
    }).returning();

    return new Response(JSON.stringify({ success: true, review: created[0] }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
