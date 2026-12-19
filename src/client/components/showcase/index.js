import { $, $$, esc } from '../../core/dom.js';
import { getState } from '../../core/store.js';
import { cell } from '../projects/art.js';
import { openCase } from '../case-study/index.js';
let current = 0;
export function renderShowcase({ projects }) {
  if (current >= projects.length) current = 0;
  const project = projects[current];
  $('.switcher').hidden = projects.length < 2;
  const stage = $('#showcaseStage');
  if (!project) {
    stage.textContent = 'No projects to display yet.';
    return;
  }
  const details = project.demo || project.images?.some((url, i) => i > 0 && url);
  stage.innerHTML =
    '<button class="project-mosaic" aria-label="Open ' +
    esc(project.title) +
    ' case study">' +
    cell(project, 'primary', 0) +
    (details
      ? '<div class="mosaic-small">' +
        (project.demo || project.images[1] ? cell(project, 'secondary', 1) : '') +
        (project.demo || project.images[2] ? cell(project, 'tertiary', 2) : '') +
        '</div>'
      : '') +
    '</button><div class="caption"><h3>' +
    esc(project.title) +
    (project.demo ? ' <small>Concept</small>' : '') +
    '</h3><a class="underlink" href="#projects">All case studies</a></div>';
}
export function initShowcase() {
  const stage = $('#showcaseStage');
  stage.addEventListener('click', (event) => {
    if (event.target.closest('.project-mosaic')) openCase(getState().projects[current].id);
  });
  $$('.switcher button').forEach(
    (button) =>
      (button.onclick = () => {
        const state = getState(),
          count = state.projects.length;
        if (!count) return;
        current = (current + Number(button.dataset.step) + count) % count;
        renderShowcase(state);
      }),
  );
  let start;
  stage.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches[0];
    },
    { passive: true },
  );
  stage.addEventListener(
    'touchend',
    (event) => {
      if (!start) return;
      const end = event.changedTouches[0],
        dx = end.clientX - start.clientX;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5)
        $('[data-step="' + (dx < 0 ? 1 : -1) + '"]').click();
      start = null;
    },
    { passive: true },
  );
}
