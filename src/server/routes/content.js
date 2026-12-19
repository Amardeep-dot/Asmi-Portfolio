import { json } from '../lib/http.js';
import { requireAdmin } from '../lib/auth.js';
import { cleanContent } from '../lib/validation.js';
import { readPortfolio, writePortfolio } from '../storage/content.js';

export async function getContent(env) {
  if (!env.DB) return json({ error: 'Portfolio storage is not configured.' }, 503);
  try {
    return json({ content: await readPortfolio(env.DB) });
  } catch (error) {
    console.error('Portfolio read failed:', error);
    return json({ error: 'Portfolio storage unavailable.' }, 503);
  }
}
export async function putContent(request, env) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return json({ error: 'Portfolio storage is not configured.' }, 503);
  if (Number(request.headers.get('content-length') || 0) > 1_000_000)
    return json({ error: 'Portfolio content is too large.' }, 413);
  let content;
  try {
    const raw = await request.text();
    if (raw.length > 1_000_000) return json({ error: 'Portfolio content is too large.' }, 413);
    content = cleanContent(JSON.parse(raw));
  } catch (error) {
    return json({ error: error.message || 'Invalid portfolio content.' }, 400);
  }
  try {
    await writePortfolio(env.DB, content);
    return json({ content });
  } catch (error) {
    console.error('Portfolio write failed:', error);
    return json({ error: 'Unable to save changes. Try again later.' }, 503);
  }
}
