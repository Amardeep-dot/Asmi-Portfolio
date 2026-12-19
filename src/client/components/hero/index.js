import { $, reducedMotion } from '../../core/dom.js';
import { initLivingPortrait } from './ascii-portrait.js';
export function initHero() {
  initLivingPortrait($('#livingPortrait'), $('.portrait-fallback'), $('.portrait-stage'));
  const hero = $('.hero');
  if (reducedMotion() || !matchMedia('(pointer:fine)').matches) return;
  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    $('.hero-picture').style.transform =
      'scale(1.025) translate(' + -x * 9 + 'px,' + -y * 6 + 'px)';
  });
  hero.addEventListener('pointerleave', () => ($('.hero-picture').style.transform = 'scale(1.02)'));
}
