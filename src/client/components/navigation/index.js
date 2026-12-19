import { $, $$, clamp, reducedMotion } from '../../core/dom.js';
import { onScroll } from '../../core/scroll.js';

export function initNavigation() {
  const nav = $('#nav');
  const dock = $('#navLinks');
  const links = $$('.dock-link', dock);
  const sections = ['home', 'work', 'projects', 'about', 'services', 'contact'];
  onScroll(() => {
    nav.classList.toggle('pinned', scrollY > 50);
    let active = 'home';
    for (const section of sections) {
      if ($('#' + section).getBoundingClientRect().top < innerHeight * 0.36)
        active = section === 'projects' ? 'work' : section;
    }
    for (const link of links) {
      if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  });

  // Original spring-driven proximity magnification, isolated from navigation routing.
  if (reducedMotion() || !matchMedia('(pointer: fine)').matches) return;
  let cursor = null;
  let animation = 0;
  const nodes = links.map((element) => ({ element, scale: 0, velocity: 0 }));
  function frame() {
    let moving = false;
    for (const item of nodes) {
      const rect = item.element.getBoundingClientRect();
      const distance = cursor === null ? Infinity : Math.abs(cursor - (rect.left + rect.width / 2));
      const influence = clamp(1 - distance / 114);
      const target = influence * influence;
      item.velocity = (item.velocity + (target - item.scale) * 0.17) * 0.71;
      item.scale += item.velocity;
      item.element.style.setProperty('--lift', (-5 * item.scale).toFixed(2) + 'px');
      item.element.style.setProperty('--magnify', (1 + 0.12 * item.scale).toFixed(3));
      moving ||= Math.abs(target - item.scale) > 0.002 || Math.abs(item.velocity) > 0.002;
    }
    animation = moving ? requestAnimationFrame(frame) : 0;
  }
  function animate() {
    if (!animation) animation = requestAnimationFrame(frame);
  }
  dock.addEventListener('pointermove', (event) => {
    cursor = event.clientX;
    animate();
  });
  dock.addEventListener('pointerleave', () => {
    cursor = null;
    animate();
  });
}
