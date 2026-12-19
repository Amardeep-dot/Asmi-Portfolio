import { $, esc, safeUrl, icon } from '../../core/dom.js';
import { socials } from '../../data/socials.js';
import { toast } from '../toast/index.js';
import { initMeadow } from './meadow.js';
export function initContact() {
  $('#year').textContent = new Date().getFullYear();
  initMeadow();
}
export function renderContact(state) {
  const c = state.contact || {};
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email || '') ? c.email : '';
  $('#contactAction').innerHTML = email
    ? '<a class="button lime" href="mailto:' +
      esc(email) +
      '">Email me</a><button class="button glass" id="copyEmail">Copy email</button>'
    : '<a class="button lime" href="#work">Explore my work</a>';
  if (email)
    $('#copyEmail').onclick = async () => {
      try {
        await navigator.clipboard.writeText(email);
        toast('Email copied');
      } catch {
        toast(email);
      }
    };
  let hasMissing = false;
  $('#socials').innerHTML = socials
    .map(([key, label, path]) => {
      const href = safeUrl(c[key]);
      if (!href) hasMissing = true;
      return href
        ? '<a class="social" href="' +
            esc(href) +
            '" target="_blank" rel="noopener noreferrer">' +
            icon(path) +
            esc(label) +
            '</a>'
        : '<span class="social" aria-disabled="true" title="Profile link to be added">' +
            icon(path) +
            esc(label) +
            '</span>';
    })
    .join('');
  $('#socialNote').textContent =
    hasMissing || !email ? 'Contact details and profile links will be added soon.' : '';
  let resume = safeUrl(c.resume);
  $('#resumeLink').hidden = !resume;
  if (resume) $('#resumeLink').href = resume;
}
