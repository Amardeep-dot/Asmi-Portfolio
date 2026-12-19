import { $, $$ } from './dom.js';
const callbacks = new Set();
let scheduled = false;
export function requestScrollFrame() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    callbacks.forEach((fn) => fn());
  });
}
export function onScroll(callback) {
  callbacks.add(callback);
  requestScrollFrame();
  return () => callbacks.delete(callback);
}
export function initScroll() {
  addEventListener('scroll', requestScrollFrame, { passive: true });
  addEventListener('resize', requestScrollFrame);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
  });
  $$('.reveal').forEach((el) => observer.observe(el));
  const about = $('#about');
  onScroll(() => {
    const distance = about.getBoundingClientRect().top / innerHeight;
    about.style.setProperty('--sweep', Math.min(1, Math.max(0, (1.16 - distance) * 1.7)));
  });
}
