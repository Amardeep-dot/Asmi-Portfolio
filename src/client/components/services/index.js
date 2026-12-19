import { $, $$, esc } from '../../core/dom.js';
import { services } from '../../data/services.js';

export function initServices() {
  const list = $('#serviceList');
  list.innerHTML = services
    .map((service, index) => {
      const [, title, description, deliverables] = service;
      const number = String(index + 1).padStart(2, '0');
      return (
        '<article class="service-item">' +
        '<span class="service-number" aria-hidden="true">' +
        number +
        '</span>' +
        '<div class="service-body"><h3>' +
        esc(title) +
        '</h3><p>' +
        esc(description) +
        '</p><div class="service-details" id="service-' +
        index +
        '">' +
        '<div class="deliverables">' +
        deliverables.map((item) => '<span>' + esc(item) + '</span>').join('') +
        '</div></div></div>' +
        '<button class="service-toggle" aria-label="Show deliverables for ' +
        esc(title) +
        '" aria-expanded="false" aria-controls="service-' +
        index +
        '"><span aria-hidden="true">+</span></button></article>'
      );
    })
    .join('');
  list.addEventListener('click', (event) => {
    const button = event.target.closest('.service-toggle');
    if (!button) return;
    const item = button.closest('.service-item');
    const opening = !item.classList.contains('open');
    $$('.service-item', list).forEach((row) => {
      row.classList.remove('open');
      $('.service-toggle', row).setAttribute('aria-expanded', 'false');
    });
    if (opening) {
      item.classList.add('open');
      button.setAttribute('aria-expanded', 'true');
    }
  });
}
