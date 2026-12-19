import { $, esc } from '../../../core/dom.js';
import { socials } from '../../../data/socials.js';

export function contactForm(contact = {}) {
  const links = socials
    .map(
      ([key, label]) =>
        '<label>' +
        label +
        ' profile URL<input name="' +
        key +
        '" type="url" value="' +
        esc(contact[key]) +
        '" placeholder="https://…"></label>',
    )
    .join('');
  return (
    '<form class="admin-form" id="contactForm">' +
    '<label>Public contact email<input name="email" type="email" value="' +
    esc(contact.email) +
    '" placeholder="hello@example.com"></label>' +
    links +
    '<label>Résumé URL (optional)<input type="url" name="resume" placeholder="https://…" value="' +
    esc(contact.resume) +
    '"></label>' +
    '<p class="form-note">Empty fields are not linked. For WhatsApp, use a click-to-chat URL (https://wa.me/ followed by the country code and number).</p>' +
    '<p class="form-error" role="alert"></p><div class="form-actions"><button type="submit" class="button solid">Save contact details</button></div></form>'
  );
}
export function bindContactForm(root, onSave) {
  const form = $('#contactForm', root);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('button[type=submit]', form);
    button.disabled = true;
    $('.form-error', form).textContent = '';
    try {
      await onSave(Object.fromEntries(new FormData(form)));
    } catch (error) {
      $('.form-error', form).textContent = error.message;
      button.disabled = false;
    }
  });
}
