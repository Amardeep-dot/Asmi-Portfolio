import { adminAuth } from './lib/auth.js';
import { json, notFound } from './lib/http.js';
import { getContent, putContent } from './routes/content.js';
import { uploadImage, getImage } from './routes/media.js';
import { getAsset } from './routes/assets.js';

/** Single, auditable Cloudflare Worker entry point. */
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const method = request.method;
    if (path === '/api/admin' && method === 'GET') return json(adminAuth(request, env));
    if (path === '/api/content') {
      if (method === 'GET') return getContent(env);
      if (method === 'PUT') return putContent(request, env);
      return json({ error: 'Method not allowed.' }, 405);
    }
    if (path === '/api/upload' && method === 'POST') return uploadImage(request, env);
    if (/^\/media\/[a-z0-9.-]+$/i.test(path) && method === 'GET')
      return getImage(env, path.slice(7));
    if (method === 'GET' || method === 'HEAD') return getAsset(path, method) || notFound();
    return notFound();
  },
};
