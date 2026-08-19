import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async ({ params, locals }) => {
  const key = params.key;

  if (!key) {
    return new Response('Not found', { status: 404 });
  }

  try {
    const bucket = locals.runtime?.env?.BUCKET as any;

    if (bucket && typeof bucket.get === 'function') {
      const object = await bucket.get(key);

      if (!object) {
        return new Response('Media object not found in R2', { status: 404 });
      }

      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set('etag', object.httpEtag);
      // Cache globally on Cloudflare CDN Edge for 1 year
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      headers.set('CDN-Cache-Control', 'public, max-age=31536000, immutable');

      return new Response(object.body, {
        headers,
      });
    }

    return new Response('R2 bucket binding not available', { status: 500 });
  } catch (err: any) {
    console.error('Media fetch error:', err);
    return new Response(err.message || 'Media stream error', { status: 500 });
  }
};
