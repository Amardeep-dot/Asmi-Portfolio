const text = (value, length) => (typeof value === 'string' ? value.trim().slice(0, length) : '');
const themes = new Set(['bloom', 'forma', 'orbit', 'generic']);
const links = ['linkedin', 'instagram', 'twitter', 'whatsapp', 'resume'];
export function allowedUrl(value) {
  if (typeof value !== 'string') return '';
  if (/^\/media\/[a-z0-9.-]+$/i.test(value)) return value;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
function validatedUrl(value, message) {
  const url = allowedUrl(value);
  if (value && !url) throw new Error(message);
  return url;
}
export function cleanContent(input) {
  if (!input || !Array.isArray(input.projects) || input.projects.length > 60)
    throw new Error('Portfolio must contain at most 60 projects.');
  const projects = input.projects.map((project) => {
    if (
      !project ||
      typeof project !== 'object' ||
      !text(project.title, 100) ||
      !text(project.category, 100) ||
      !text(project.description, 500)
    )
      throw new Error('Each project needs a title, category and description.');
    return {
      id: text(project.id, 80) || crypto.randomUUID(),
      title: text(project.title, 100),
      category: text(project.category, 100),
      description: text(project.description, 500),
      challenge: text(project.challenge, 3000),
      approach: text(project.approach, 3000),
      outcome: text(project.outcome, 3000),
      role: text(project.role, 300),
      link: validatedUrl(project.link, 'Invalid live project URL.'),
      theme: themes.has(project.theme) ? project.theme : 'generic',
      demo: project.demo === true,
      images: Array.isArray(project.images)
        ? project.images.slice(0, 3).map((url) => validatedUrl(url, 'Invalid project image URL.'))
        : [],
    };
  });
  if (new Set(projects.map((project) => project.id)).size !== projects.length)
    throw new Error('Duplicate project identifiers.');
  const contact = {
    profilesConfigured: input.contact?.profilesConfigured === true,
    email: text(input.contact?.email, 320),
  };
  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))
    throw new Error('Invalid contact email.');
  for (const key of links)
    contact[key] = validatedUrl(text(input.contact?.[key], 2048), 'Invalid ' + key + ' URL.');
  return { projects, contact };
}
export function imageFormat(bytes) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return { mime: 'image/jpeg', extension: 'jpg' };
  if (bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71)
    return { mime: 'image/png', extension: 'png' };
  if (
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  )
    return { mime: 'image/webp', extension: 'webp' };
  return null;
}
