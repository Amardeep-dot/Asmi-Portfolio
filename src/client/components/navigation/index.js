import { $, $$ } from '../../core/dom.js';
import { onScroll } from '../../core/scroll.js';
export function initNavigation() {
  const nav = $('#nav'),
    toggle = $('.menu-toggle'),
    links = $$('#navLinks a');
  function menu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }
  toggle.onclick = () => menu(!nav.classList.contains('open'));
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target)) menu(false);
  });
  document.addEventListener('focusin', (e) => {
    if (!nav.contains(e.target)) menu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      menu(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width:760px)').addEventListener('change', () => menu(false));
  onScroll(() => {
    const compact = scrollY > 80;
    if (nav.classList.contains('compact') !== compact) menu(false);
    nav.classList.toggle('compact', compact);
    let current = null;
    for (const link of links)
      if ($(link.hash).getBoundingClientRect().top < innerHeight * 0.4) current = link;
    for (const link of links)
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
  });
}
