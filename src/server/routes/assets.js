import { ASSETS } from 'portfolio:assets';
const decode = (value) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
export function getAsset(path, method) {
  // Own-property check prevents requests such as /constructor from being treated as files.
  if (!Object.hasOwn(ASSETS, path)) return null;
  const asset = ASSETS[path];
  return new Response(method === 'HEAD' ? null : asset.base64 ? decode(asset.base64) : asset.body, {
    headers: {
      'content-type': asset.mime,
      'cache-control': path.startsWith('/assets/') ? 'public, max-age=86400' : 'no-cache',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      ...(path === '/' ? { 'permissions-policy': 'camera=(), microphone=(), geolocation=()' } : {}),
    },
  });
}
