// Cloudflare Pages Function: chuyen /api/* sang backend Render.
// Can dat bien moi truong API_BASE_URL tren Cloudflare Pages.
export async function onRequest(context) {
  const { request, env } = context;
  const base = String(env.API_BASE_URL || '').replace(/\/+$/, '');

  if (!base) {
    return new Response(
      JSON.stringify({
        message: 'API_BASE_URL chua duoc cau hinh tren Cloudflare Pages',
      }),
      {
        status: 500,
        headers: { 'content-type': 'application/json' },
      },
    );
  }

  const incoming = new URL(request.url);
  const target = base + incoming.pathname + incoming.search;

  const headers = new Headers(request.headers);
  headers.delete('host');

  const init = {
    method: request.method,
    headers,
    redirect: 'manual',
  };

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = request.body;
  }

  return fetch(target, init);
}
