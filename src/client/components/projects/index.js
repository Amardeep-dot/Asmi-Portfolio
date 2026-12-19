import { $, $$, esc } from '../../core/dom.js';
import { getState } from '../../core/store.js';
import { requestScrollFrame } from '../../core/scroll.js';
import { openCase } from '../case-study/index.js';
import { cell } from './art.js';

let activeFilter = 'All';
export function renderProjects(state = getState()) {
  const filters = ['All', ...new Set(state.projects.map((project) => project.category))];
  if (!filters.includes(activeFilter)) activeFilter = 'All';
  $('#filters').hidden = filters.length < 3;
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
          (project) =>
            '<article class="study">' +
            cell(project, 'secondary', project.images?.[1] ? 1 : 0) +
            '<div><h3>' +
            esc(project.title) +
            '</h3><p>' +
            esc(project.description) +
            '</p>' +
            (project.demo ? '<span class="demo-tag">Illustrative concept</span>' : '') +
            '</div><button class="button solid" data-case="' +
            esc(project.id) +
            '" aria-label="Read case study for ' +
            esc(project.title) +
            '">Read case study</button></article>',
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
}
