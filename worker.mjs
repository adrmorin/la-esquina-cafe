import { contact } from './contact.mjs';
import { assets } from './dist/assets.generated.mjs';

export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/contact') return contact(request, env.DB);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
    const asset = assets.get(path === '/' ? '/index.html' : path);
    if (!asset) return new Response('Página no encontrada.', { status: 404 });
    const [mime, base64] = asset;
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(base64), (character) => character.charCodeAt(0)), {
      headers: {
        'Content-Type': mime,
        'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
};

