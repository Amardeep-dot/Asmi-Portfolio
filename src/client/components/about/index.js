import { $, $$, esc, clamp, reducedMotion } from '../../core/dom.js';
import { onScroll } from '../../core/scroll.js';
export function initAbout() {
  const text = $('[data-word-reveal]');
  text.innerHTML = text.textContent
    .trim()
    .split(/\s+/)
    .map((word) => '<span>' + esc(word) + '</span>')
    .join(' ');
  const words = $$('span', text);
  if (reducedMotion()) {
    words.forEach((word) => word.classList.add('lit'));
    return;
  }
  onScroll(() => {
    const rect = text.getBoundingClientRect();
    const progress = clamp((innerHeight * 0.87 - rect.top) / (rect.height + innerHeight * 0.23));
    words.forEach((word, index) =>
      word.classList.toggle('lit', index < Math.max(1, progress * words.length)),
    );
  });
}
