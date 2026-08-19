import type { APIRoute } from 'astro';
import { verifySessionToken } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  // Check admin session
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
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return new Response(JSON.stringify({ error: 'No file provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Sanitize filename and create unique key
    const timestamp = Date.now();
    const safeName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '-')
      .replace(/-+/g, '-');
    const key = `uploads/${timestamp}_${safeName}`;

    // Get Cloudflare R2 bucket from runtime env
    const bucket = locals.runtime?.env?.BUCKET as any;

    if (bucket && typeof bucket.put === 'function') {
      const buffer = await file.arrayBuffer();
      await bucket.put(key, buffer, {
        httpMetadata: {
          contentType: file.type || 'application/octet-stream',
        },
      });

      const mediaUrl = `/api/media/${key}`;

      return new Response(
        JSON.stringify({
          success: true,
          url: mediaUrl,
          key,
          size: file.size,
          type: file.type,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    } else {
      // Fallback for local development if R2 is not bound locally
      return new Response(
        JSON.stringify({
          success: true,
          url: `/assets/hero.jpg`,
          key: 'fallback',
          note: 'R2 bucket simulated locally',
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  } catch (err: any) {
    console.error('Upload error:', err);
    return new Response(JSON.stringify({ error: err.message || 'Upload failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
