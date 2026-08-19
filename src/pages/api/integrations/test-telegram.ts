import type { APIRoute } from 'astro';
import { verifySessionToken } from '../../../lib/auth';
import { sendTelegramTestPing } from '../../../lib/integrations/telegram';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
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
    const { token, chatId } = await request.json();
    if (!token || !chatId) {
      return new Response(JSON.stringify({ error: 'Token and Chat ID are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result = await sendTelegramTestPing(token, chatId);
    if (result.ok) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ error: result.description || 'Telegram ping failed' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
