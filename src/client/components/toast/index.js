import { $ } from '../../core/dom.js';
export function toast(t) {
  const x = $('#toast');
  x.textContent = t;
  x.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => x.classList.remove('show'), 3000);
}
