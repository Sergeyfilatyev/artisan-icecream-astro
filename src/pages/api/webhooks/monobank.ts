import type { APIRoute } from 'astro';
import { getDb, orders } from '../../../db';
import { eq } from 'drizzle-orm';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body: any = await request.json();

    // Monobank webhook payload
    const { reference, status } = body;

    if (reference && (status === 'success' || status === 'processing')) {
      const db = getDb(locals.runtime?.env?.DB);
      const newStatus = status === 'success' ? 'paid' : 'confirmed';

      await db
        .update(orders)
        .set({ status: newStatus })
        .where(eq(orders.orderNumber, reference));

      console.log(`Monobank Webhook: Order #${reference} status updated to ${newStatus}`);
    }

    return new Response(JSON.stringify({ status: 'ok' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('Monobank webhook error:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
