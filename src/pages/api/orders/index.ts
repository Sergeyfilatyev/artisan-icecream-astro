import type { APIRoute } from 'astro';
import { getDb, orders } from '@/db';
import { desc, eq } from 'drizzle-orm';
import { isAuthenticated } from '@/lib/auth';

export const prerender = false;

// Public: Create new order
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      deliveryAddress,
      deliveryNotes,
      items,
      totalAmount,
    } = body;

    if (!customerName || !customerPhone || !deliveryAddress || !items || items.length === 0) {
      return new Response(JSON.stringify({ error: 'Missing required order fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const orderNumber = `ICE-${Math.floor(1000 + Math.random() * 9000)}`;
    const db = getDb(locals.runtime?.env?.DB);

    const newOrder = await db.insert(orders).values({
      orderNumber,
      customerName,
      customerPhone,
      customerEmail: customerEmail || null,
      deliveryAddress,
      deliveryNotes: deliveryNotes || null,
      itemsJson: JSON.stringify(items),
      totalAmount: Number(totalAmount) || 0,
      status: 'new',
      createdAt: new Date().toISOString(),
    }).returning();

    return new Response(JSON.stringify({ success: true, orderNumber, order: newOrder[0] }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('Order creation error:', err);
    return new Response(JSON.stringify({ error: err.message || 'Failed to place order' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

// Admin: Get all orders
export const GET: APIRoute = async ({ cookies, locals }) => {
  const isAuth = await isAuthenticated(cookies);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const db = getDb(locals.runtime?.env?.DB);
    const list = await db.select().from(orders).orderBy(desc(orders.id));
    return new Response(JSON.stringify({ orders: list }), {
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

// Admin: Update order status
export const PATCH: APIRoute = async ({ request, cookies, locals }) => {
  const isAuth = await isAuthenticated(cookies);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return new Response(JSON.stringify({ error: 'Order ID and status are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const db = getDb(locals.runtime?.env?.DB);
    const updated = await db.update(orders)
      .set({ status })
      .where(eq(orders.id, Number(id)))
      .returning();

    return new Response(JSON.stringify({ success: true, order: updated[0] }), {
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
