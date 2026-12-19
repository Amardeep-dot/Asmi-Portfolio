import { $, esc, safeUrl, icon } from '../../core/dom.js';
import { socials } from '../../data/socials.js';
import { toast } from '../toast/index.js';
export function initContact() {
  $('#year').textContent = new Date().getFullYear();
}
export function renderContact(state) {
  const contact = state.contact || {};
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email || '') ? contact.email : '';
  $('#contactAction').innerHTML = email
    ? '<a class="button glass" href="mailto:' +
      esc(email) +
      '">Email me</a><button class="button glass" id="copyEmail">Copy email</button>'
    : '';
  if (email)
    $('#copyEmail').onclick = async () => {
      try {
        await navigator.clipboard.writeText(email);
        toast('Email copied');
      } catch {
        toast(email);
      }
    };
  $('#socials').innerHTML = socials
    .map(([key, label, path]) => {
      const href = safeUrl(contact[key]);
      return href
        ? '<a class="button ' +
            (key === 'whatsapp' ? 'lime' : 'glass') +
            '" href="' +
            esc(href) +
            '" target="_blank" rel="noopener noreferrer">' +
            icon(path) +
            esc(label) +
            '</a>'
        : '';
    })
    .join('');
  const resume = safeUrl(contact.resume);
  $('#resumeLink').hidden = !resume;
  if (resume) $('#resumeLink').href = resume;
}
