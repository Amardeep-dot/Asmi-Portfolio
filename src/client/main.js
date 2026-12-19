import { $, $$ } from './core/dom.js';
import { getState, subscribe, loadContent } from './core/store.js';
import { initScroll, requestScrollFrame } from './core/scroll.js';
import { initNavigation } from './components/navigation/index.js';
import { initMotion } from './core/motion.js';
import { initShowcase, renderShowcase } from './components/showcase/index.js';
import { initProjects, renderProjects } from './components/projects/index.js';

import { initServices } from './components/services/index.js';
import { initContact, renderContact } from './components/contact/index.js';
import { initAdmin } from './components/admin/index.js';

function render(state) {
  renderShowcase(state);
  renderProjects(state);
  renderContact(state);
  requestScrollFrame();
}

function bootstrap() {
  initScroll();
  initNavigation();
  initMotion();
  initShowcase();
  initProjects();

  initServices();
  initContact();
  initAdmin();
  $$('dialog').forEach((dialog) => {
    $('.close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
  render(getState());
  subscribe(render);
  loadContent();
}
bootstrap();
