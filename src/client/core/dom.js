export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  );
export function safeUrl(value) {
  if (typeof value !== 'string') return '';
  if (/^\/media\/[a-z0-9.-]+$/i.test(value) || /^\/assets\/[a-z0-9/._-]+$/i.test(value))
    return value;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
export const icon = (path) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>';
export const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
