import { $, esc, safeUrl } from '../../core/dom.js';
import { getState } from '../../core/store.js';
import { art } from '../projects/art.js';
export function openCase(id) {
  const p = getState().projects.find((x) => x.id === id);
  if (!p) return;
  const sections = [
    ['The brief', p.challenge],
    ['The approach', p.approach],
    [p.demo ? 'Concept scope' : 'The outcome', p.outcome],
    ['My contribution', p.role],
  ].filter((x) => x[1]);
  $('#caseContent').innerHTML =
    '<div class="case-category">' +
    esc(p.category) +
    '</div><h2>' +
    esc(p.title) +
    '</h2>' +
    (p.demo ? '<span class="demo-tag">Illustrative concept</span>' : '') +
    '<div class="case-visual">' +
    (safeUrl(p.images?.[0])
      ? '<img src="' + esc(safeUrl(p.images[0])) + '" alt="' + esc(p.title) + ' preview">'
      : art(p, 'primary')) +
    '</div><p>' +
    esc(p.description) +
    '</p>' +
    sections
      .map(
        (x) =>
          '<section class="case-section"><h3>' +
          esc(x[0]) +
          '</h3><p>' +
          esc(x[1]) +
          '</p></section>',
      )
      .join('') +
    (p.images ?? [])
      .slice(1)
      .map(safeUrl)
      .filter(Boolean)
      .map(
        (url) =>
          '<img class="case-detail" src="' +
          esc(url) +
          '" alt="' +
          esc(p.title) +
          ' detail" loading="lazy" />',
      )
      .join('') +
    (safeUrl(p.link)
      ? '<a class="button solid" href="' +
        esc(safeUrl(p.link)) +
        '" target="_blank" rel="noopener noreferrer">View live project</a>'
      : '');
  $('#caseDialog').showModal();
  $('#caseDialog').scrollTop = 0;
}
