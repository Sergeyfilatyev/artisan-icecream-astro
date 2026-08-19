import type { APIRoute } from 'astro';
import { getDb, reviews } from '@/db';
import { eq } from 'drizzle-orm';
import { isAuthenticated } from '@/lib/auth';

export const prerender = false;

// PUT update review (Admin only)
export const PUT: APIRoute = async ({ params, request, cookies, locals }) => {
  const isAuth = await isAuthenticated(cookies);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const id = Number(params.id);
  if (!id) {
    return new Response(JSON.stringify({ error: 'Invalid review ID' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const db = getDb(locals.runtime?.env?.DB);

    const updateData: Partial<typeof reviews.$inferInsert> = {};
    if (body.authorRu !== undefined) updateData.authorRu = body.authorRu;
    if (body.authorEn !== undefined) updateData.authorEn = body.authorEn;
    if (body.roleRu !== undefined) updateData.roleRu = body.roleRu;
    if (body.roleEn !== undefined) updateData.roleEn = body.roleEn;
    if (body.textRu !== undefined) updateData.textRu = body.textRu;
    if (body.textEn !== undefined) updateData.textEn = body.textEn;
    if (body.flavorRu !== undefined) updateData.flavorRu = body.flavorRu;
    if (body.flavorEn !== undefined) updateData.flavorEn = body.flavorEn;
    if (body.avatar !== undefined) updateData.avatar = body.avatar;
    if (body.rating !== undefined) updateData.rating = Number(body.rating);
    if (body.sortOrder !== undefined) updateData.sortOrder = Number(body.sortOrder);

    const updated = await db.update(reviews)
      .set(updateData)
      .where(eq(reviews.id, id))
      .returning();

    return new Response(JSON.stringify({ success: true, review: updated[0] }), {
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

// DELETE review (Admin only)
export const DELETE: APIRoute = async ({ params, cookies, locals }) => {
  const isAuth = await isAuthenticated(cookies);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const id = Number(params.id);
  if (!id) {
    return new Response(JSON.stringify({ error: 'Invalid review ID' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const db = getDb(locals.runtime?.env?.DB);
    await db.delete(reviews).where(eq(reviews.id, id));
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
