import { json, sameOrigin } from './http.js';

/** These identity headers are injected by the trusted ChatGPT Sites ingress.
 * An independent deployment MUST replace this adapter with its own verified authentication.
 */
export function adminAuth(request, env) {
  const id = request.headers.get('oai-authenticated-user-id');
  const email = (request.headers.get('oai-authenticated-user-email') || '').trim().toLowerCase();
  const configured =
    typeof env.ADMIN_EMAIL === 'string' ? env.ADMIN_EMAIL.trim().toLowerCase() : '';
  const signedIn = Boolean(id && email);
  return { signedIn, authorized: Boolean(signedIn && configured && email === configured) };
}
export function requireAdmin(request, env) {
  if (!adminAuth(request, env).authorized)
    return json({ error: 'Only the authorized portfolio administrator may make changes.' }, 403);
  if (!sameOrigin(request)) return json({ error: 'Invalid origin.' }, 403);
  return null;
}
