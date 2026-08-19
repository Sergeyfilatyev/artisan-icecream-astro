import type { APIRoute } from 'astro';
import { getDb, products } from '@/db';
import { asc } from 'drizzle-orm';
import { isAuthenticated } from '@/lib/auth';

export const prerender = false;

// GET all products
export const GET: APIRoute = async ({ locals }) => {
  try {
    const db = getDb(locals.runtime?.env?.DB);
    const list = await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id));
    return new Response(JSON.stringify({ products: list }), {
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

// POST create product (Admin only)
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
      nameRu,
      nameEn,
      descriptionRu,
      descriptionEn,
      price,
      category,
      imageUrl,
      badgeRu,
      badgeEn,
      ingredientsRu,
      ingredientsEn,
      inStock,
      sortOrder,
    } = body;

    if (!nameRu || !nameEn || !price || !imageUrl) {
      return new Response(JSON.stringify({ error: 'Missing required product fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const slug = (body.slug || nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) + '-' + Date.now().toString(36);
    const db = getDb(locals.runtime?.env?.DB);

    const created = await db.insert(products).values({
      slug,
      nameRu,
      nameEn,
      descriptionRu: descriptionRu || '',
      descriptionEn: descriptionEn || '',
      price: Number(price),
      category: category || 'gelato',
      imageUrl,
      badgeRu: badgeRu || null,
      badgeEn: badgeEn || null,
      ingredientsRu: ingredientsRu || null,
      ingredientsEn: ingredientsEn || null,
      inStock: inStock !== undefined ? (inStock ? 1 : 0) : 1,
      sortOrder: Number(sortOrder) || 0,
      createdAt: new Date().toISOString(),
    }).returning();

    return new Response(JSON.stringify({ success: true, product: created[0] }), {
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
