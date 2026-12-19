import { $, $$, clamp, reducedMotion } from './dom.js';

const callbacks = new Set();
let scheduled = false;
function render() {
  scheduled = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress').style.width = (max ? clamp(scrollY / max) * 100 : 0) + '%';
  callbacks.forEach((callback) => callback());
}
export function requestScrollFrame() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(render);
  }
}
export function onScroll(callback) {
  callbacks.add(callback);
  requestScrollFrame();
  return () => callbacks.delete(callback);
}
export function initScroll() {
  addEventListener('scroll', requestScrollFrame, { passive: true });
  addEventListener('resize', requestScrollFrame, { passive: true });
  const reveals = $$('.reveal');
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    reveals.forEach((item) => item.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    reveals.forEach((element) => observer.observe(element));
  }
}
