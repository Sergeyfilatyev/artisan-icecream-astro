import type { APIRoute } from 'astro';
import { getDb, products } from '@/db';
import { eq } from 'drizzle-orm';
import { isAuthenticated } from '@/lib/auth';

export const prerender = false;

// PUT update product (Admin only)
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
    return new Response(JSON.stringify({ error: 'Invalid product ID' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const db = getDb(locals.runtime?.env?.DB);

    const updateData: Partial<typeof products.$inferInsert> = {};
    if (body.nameRu !== undefined) updateData.nameRu = body.nameRu;
    if (body.nameEn !== undefined) updateData.nameEn = body.nameEn;
    if (body.descriptionRu !== undefined) updateData.descriptionRu = body.descriptionRu;
    if (body.descriptionEn !== undefined) updateData.descriptionEn = body.descriptionEn;
    if (body.price !== undefined) updateData.price = Number(body.price);
    if (body.category !== undefined) updateData.category = body.category;
    if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl;
    if (body.badgeRu !== undefined) updateData.badgeRu = body.badgeRu;
    if (body.badgeEn !== undefined) updateData.badgeEn = body.badgeEn;
    if (body.ingredientsRu !== undefined) updateData.ingredientsRu = body.ingredientsRu;
    if (body.ingredientsEn !== undefined) updateData.ingredientsEn = body.ingredientsEn;
    if (body.inStock !== undefined) updateData.inStock = body.inStock ? 1 : 0;
    if (body.sortOrder !== undefined) updateData.sortOrder = Number(body.sortOrder);

    const updated = await db.update(products)
      .set(updateData)
      .where(eq(products.id, id))
      .returning();

    if (updated.length === 0) {
      return new Response(JSON.stringify({ error: 'Product not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, product: updated[0] }), {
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

// DELETE product (Admin only)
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
    return new Response(JSON.stringify({ error: 'Invalid product ID' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const db = getDb(locals.runtime?.env?.DB);
    await db.delete(products).where(eq(products.id, id));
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
