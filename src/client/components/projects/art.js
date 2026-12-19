import { esc, safeUrl } from '../../core/dom.js';
export function art(p, type) {
  const theme = ['bloom', 'forma', 'orbit'].includes(p.theme) ? p.theme : 'generic';
  const copy = {
    bloom: {
      primary: ['BOTANICAL LIFESTYLE', 'bloom.', 'Rooted in nature.'],
      secondary: ['VISUAL IDENTITY', 'bloom', 'Colour & form'],
      tertiary: ['BRAND SYSTEM', 'grow.', 'Concept direction'],
    },
    forma: {
      primary: ['THE CONTENT SERIES', 'forma.', 'Everyday, with intention.'],
      secondary: ['CONTENT PILLARS', 'Share.', 'Discover / connect'],
      tertiary: ['SOCIAL CAMPAIGN', 'Connect.', 'Creative concept'],
    },
    orbit: {
      primary: ['A NEW PERSPECTIVE', 'orbit.', 'Made to move.'],
      secondary: ['LAUNCH CREATIVE', 'Move.', 'Brand momentum'],
      tertiary: ['PROMOTION', 'Go further.', 'Campaign direction'],
    },
  }[theme];
  const lines = copy?.[type] ?? [p.category, p.title, 'Project preview'];
  return (
    '<div class="art ' +
    theme +
    ' ' +
    type +
    '"><div class="art-content"><small>' +
    esc(lines[0]) +
    '</small><strong class="' +
    (type === 'primary' ? '' : 'small-type') +
    '">' +
    esc(lines[1]) +
    '</strong><small>' +
    esc(lines[2]) +
    '</small></div></div>'
  );
}
export function cell(p, type, imageIndex) {
  let url = safeUrl(p.images?.[imageIndex]);
  return (
    '<div class="mosaic-cell ' +
    type +
    '">' +
    (url
      ? '<img loading="lazy" src="' +
        esc(url) +
        '" alt="' +
        esc(p.title) +
        ' ' +
        (imageIndex === 0 ? 'main' : 'detail') +
        ' preview">'
      : art(p, type)) +
    '</div>'
  );
}
