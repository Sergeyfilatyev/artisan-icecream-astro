import type { APIRoute } from 'astro';
import { getDb, orders, siteSettings } from '../../../db';
import { desc, eq } from 'drizzle-orm';
import { verifySessionToken } from '../../../lib/auth';
import { sendTelegramOrderNotification } from '../../../lib/integrations/telegram';
import { createMonobankInvoice } from '../../../lib/integrations/monobank';

export const prerender = false;

// GET: List all orders (Admin only)
export const GET: APIRoute = async ({ request, locals }) => {
  const cookieHeader = request.headers.get('cookie') || '';
  const sessionToken = cookieHeader
    .split(';')
    .find(c => c.trim().startsWith('admin_session='))
    ?.split('=')[1];

  if (!sessionToken || !(await verifySessionToken(sessionToken))) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const db = getDb(locals.runtime?.env?.DB);
    const list = await db.select().from(orders).orderBy(desc(orders.createdAt));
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

// POST: Public Checkout Order Submission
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
      paymentMethod = 'cod', // 'cod' (cash on delivery) or 'monobank' (online payment)
      deliveryMethod = 'courier',
    } = body;

    if (!customerName || !customerPhone || !items || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ error: 'Missing required order fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const db = getDb(locals.runtime?.env?.DB);

    // Fetch site settings to check enabled integrations
    const settingsList = await db.select().from(siteSettings);
    const settingsMap: Record<string, string> = {};
    for (const s of settingsList) {
      settingsMap[s.key] = s.valueRu;
    }

    // Generate readable order number: e.g. ORD-849201
    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const fullDeliveryInfo = deliveryMethod === 'novaposhta' 
      ? `[Нова Пошта] ${deliveryAddress}` 
      : deliveryAddress;

    const [newOrder] = await db
      .insert(orders)
      .values({
        orderNumber,
        customerName,
        customerPhone,
        customerEmail: customerEmail || null,
        deliveryAddress: fullDeliveryInfo,
        deliveryNotes: deliveryNotes ? `[Оплата: ${paymentMethod}] ${deliveryNotes}` : `[Оплата: ${paymentMethod}]`,
        itemsJson: JSON.stringify(items),
        totalAmount: Number(totalAmount),
        status: 'new',
      })
      .returning();

    let paymentUrl: string | undefined = undefined;

    // 1. Monobank Payment Integration (if selected and enabled)
    const isMonobankEnabled = settingsMap['monobank_enabled'] === 'true' || settingsMap['monobank_enabled'] === '1';
    const monobankToken = settingsMap['monobank_token'];

    if (paymentMethod === 'monobank' && isMonobankEnabled && monobankToken) {
      const url = new URL(request.url);
      const origin = url.origin;

      const monoRes = await createMonobankInvoice(monobankToken, {
        orderNumber,
        totalAmount: Number(totalAmount),
        items,
        redirectUrl: `${origin}/?orderSuccess=${orderNumber}`,
        webhookUrl: `${origin}/api/webhooks/monobank`,
      });

      if (monoRes.success && monoRes.pageUrl) {
        paymentUrl = monoRes.pageUrl;
      }
    }

    // 2. Telegram Notifications Integration (if enabled)
    const isTelegramEnabled = settingsMap['telegram_enabled'] === 'true' || settingsMap['telegram_enabled'] === '1';
    const telegramToken = settingsMap['telegram_bot_token'];
    const telegramChatId = settingsMap['telegram_chat_id'];

    if (isTelegramEnabled && telegramToken && telegramChatId) {
      // Fire and forget telegram message
      sendTelegramOrderNotification(telegramToken, telegramChatId, {
        orderNumber,
        customerName,
        customerPhone,
        customerEmail,
        deliveryAddress: fullDeliveryInfo,
        deliveryNotes,
        totalAmount: Number(totalAmount),
        items,
        paymentStatus: paymentMethod === 'monobank' ? 'pending_online' : 'cod',
        deliveryMethod,
      }).catch(e => console.error('Telegram notification error:', e));
    }

    return new Response(
      JSON.stringify({
        success: true,
        order: newOrder,
        paymentUrl,
      }),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err: any) {
    console.error('Order creation error:', err);
    return new Response(JSON.stringify({ error: err.message || 'Server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

// PATCH: Update order status (Admin only)
export const PATCH: APIRoute = async ({ request, locals }) => {
  const cookieHeader = request.headers.get('cookie') || '';
  const sessionToken = cookieHeader
    .split(';')
    .find(c => c.trim().startsWith('admin_session='))
    ?.split('=')[1];

  if (!sessionToken || !(await verifySessionToken(sessionToken))) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { id, status } = await request.json();
    const db = getDb(locals.runtime?.env?.DB);

    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();

    return new Response(JSON.stringify({ success: true, order: updated }), {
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
