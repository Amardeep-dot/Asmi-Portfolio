import { $, $$, esc, clamp, reducedMotion } from '../../core/dom.js';
import { getState } from '../../core/store.js';
import { onScroll, requestScrollFrame } from '../../core/scroll.js';
import { openCase } from '../case-study/index.js';
import { cell } from './art.js';

let activeFilter = 'All';
export function renderProjects(state = getState()) {
  const filters = ['All', ...new Set(state.projects.map((project) => project.category))];
  if (!filters.includes(activeFilter)) activeFilter = 'All';
  $('#filters').innerHTML = filters
    .map(
      (label) =>
        '<button class="filter ' +
        (label === activeFilter ? 'active' : '') +
        '" aria-pressed="' +
        (label === activeFilter) +
        '" data-filter="' +
        esc(label) +
        '">' +
        esc(label) +
        '</button>',
    )
    .join('');
  const selected = state.projects.filter(
    (project) => activeFilter === 'All' || project.category === activeFilter,
  );
  $('#projectStack').innerHTML = selected.length
    ? selected
        .map(
          (project, index) =>
            '<div class="project-shell" style="--index:' +
            index +
            '"><article class="project-card" data-theme="' +
            esc(project.theme) +
            '">' +
            '<div class="project-head"><div class="project-meta"><div><div class="project-category">' +
            esc(project.category) +
            '</div><h3 class="project-title">' +
            esc(project.title) +
            '</h3>' +
            (project.demo ? '<span class="demo-tag">Illustrative concept</span>' : '') +
            '</div></div>' +
            '<button class="case-button" data-case="' +
            esc(project.id) +
            '">View project</button></div>' +
            '<div class="project-mosaic"><div class="mosaic-small">' +
            cell(project, 'secondary', 1) +
            cell(project, 'tertiary', 2) +
            '</div>' +
            cell(project, 'primary', 0) +
            '</div><p class="project-desc">' +
            esc(project.description) +
            '</p></article></div>',
        )
        .join('')
    : '<div class="empty">No projects to display yet.</div>';
  requestScrollFrame();
}
export function initProjects() {
  $('#filters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    activeFilter = button.dataset.filter;
    renderProjects();
    $$('.filter')
      .find((filter) => filter.dataset.filter === activeFilter)
      ?.focus({ preventScroll: true });
  });
  $('#projectStack').addEventListener('click', (event) => {
    const button = event.target.closest('[data-case]');
    if (button) openCase(button.dataset.case);
  });
  onScroll(() => {
    const cards = $$('.project-shell');
    if (innerWidth < 900 || innerHeight < 740 || reducedMotion()) {
      cards.forEach((card) => card.style.removeProperty('transform'));
      return;
    }
    cards.forEach((card, index) => {
      const next = cards[index + 1];
      let progress = 0;
      if (next)
        progress = clamp((innerHeight - next.getBoundingClientRect().top) / (innerHeight - 115));
      card.style.transform = 'scale(' + (1 - progress * 0.055) + ')';
    });
  });
}
