import { json, notFound } from '../lib/http.js';
import { requireAdmin } from '../lib/auth.js';
import { imageFormat } from '../lib/validation.js';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export async function uploadImage(request, env) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  if (!env.BUCKET) return json({ error: 'Image uploads are unavailable. Use an image URL.' }, 503);
  if (Number(request.headers.get('content-length') || 0) > 6_500_000)
    return json({ error: 'Image must be under 5 MB.' }, 413);
  try {
    const file = (await request.formData()).get('image');
    if (!file || typeof file.arrayBuffer !== 'function')
      return json({ error: 'Choose an image.' }, 400);
    if (file.size > MAX_IMAGE_SIZE) return json({ error: 'Image must be under 5 MB.' }, 413);
    const data = await file.arrayBuffer();
    const format = imageFormat(new Uint8Array(data));
    if (!format) return json({ error: 'Use JPG, PNG or WebP.' }, 400);
    const key = crypto.randomUUID() + '.' + format.extension;
    await env.BUCKET.put(key, data, { httpMetadata: { contentType: format.mime } });
    return json({ url: '/media/' + key });
  } catch (error) {
    console.error('Image upload failed:', error);
    return json({ error: 'Upload failed.' }, 500);
  }
}
export async function getImage(env, key) {
  if (!env.BUCKET) return notFound();
  const object = await env.BUCKET.get(key);
  if (!object) return notFound();
  return new Response(object.body, {
    headers: {
      'content-type': object.httpMetadata?.contentType || 'application/octet-stream',
      'cache-control': 'public, max-age=86400',
      'x-content-type-options': 'nosniff',
    },
  });
}
