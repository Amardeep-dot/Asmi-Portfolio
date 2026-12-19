import { $, $$, esc, safeUrl, clamp, reducedMotion } from '../../core/dom.js';
import { onScroll, requestScrollFrame } from '../../core/scroll.js';
import { art } from '../projects/art.js';
import { openCase } from '../case-study/index.js';

function tile(project, index) {
  const source = safeUrl(project.images?.[index] || project.images?.[0]);
  const variant = ['primary', 'secondary', 'tertiary'][index % 3];
  return (
    '<button class="showcase-tile" data-gallery-case="' +
    esc(project.id) +
    '" aria-label="View ' +
    esc(project.title) +
    '">' +
    '<div class="showcase-art">' +
    (source
      ? '<img src="' + esc(source) + '" loading="lazy" alt="' + esc(project.title) + '">'
      : art(project, variant)) +
    '</div><span class="showcase-caption"><span>' +
    esc(project.title) +
    '</span><span>' +
    esc(project.category) +
    '</span></span></button>'
  );
}
export function renderShowcase(state) {
  const projects = state.projects.slice(0, 8);
  const top = $('#galleryTop'),
    bottom = $('#galleryBottom');
  if (!projects.length) {
    top.innerHTML = '<div class="showcase-empty">New creative projects will appear here.</div>';
    bottom.innerHTML = '';
    $('#showcaseNote').textContent = '';
    return;
  }
  const first = projects.flatMap((project) => [tile(project, 0), tile(project, 1)]);
  const second = [...projects].reverse().flatMap((project) => [tile(project, 2), tile(project, 0)]);
  top.innerHTML = first.join('');
  bottom.innerHTML = second.join('');
  $('#showcaseNote').textContent = projects.some((project) => project.demo)
    ? 'Illustrative concepts are identified in their case studies.'
    : '';
  requestScrollFrame();
}
export function initShowcase() {
  const stage = $('#showcaseStage');
  const section = $('#work');
  stage.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-gallery-case]');
    if (tile) openCase(tile.dataset.galleryCase);
  });
  onScroll(() => {
    if (innerWidth <= 760 || innerHeight < 640 || reducedMotion()) {
      $$('.showcase-row', stage).forEach((row) => row.style.removeProperty('--shift'));
      return;
    }
    const bounds = section.getBoundingClientRect();
    const range = Math.max(1, bounds.height - innerHeight);
    const progress = clamp(-bounds.top / range);
    $$('.showcase-row', stage).forEach((row, index) => {
      const overflow = Math.max(0, row.scrollWidth - stage.clientWidth);
      const distance = overflow * (index === 0 ? progress : 1 - progress);
      row.style.setProperty('--shift', -distance + 'px');
    });
  });
}
