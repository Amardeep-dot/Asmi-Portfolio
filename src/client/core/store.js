import { defaultProjects } from '../data/projects.js';
import { publicProfiles } from '../data/socials.js';
import { api } from './api.js';

let state = {
  projects: structuredClone(defaultProjects),
  contact: { email: '', twitter: '', resume: '', ...publicProfiles },
};
const listeners = new Set();
export function getState() {
  return state;
}
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function publish(next) {
  // Older records predate the public profiles and stored blank strings.
  const contact = { ...next.contact };
  if (!contact.profilesConfigured) {
    for (const [key, url] of Object.entries(publicProfiles)) contact[key] ||= url;
  }
  state = { ...next, contact };
  for (const listener of listeners) {
    try {
      listener(state);
    } catch (error) {
      console.error('Render failed:', error);
    }
  }
}
export async function loadContent({ strict = false } = {}) {
  try {
    const { content } = await api('/api/content');
    if (content && Array.isArray(content.projects)) publish(content);
  } catch (error) {
    if (strict) throw error;
    console.warn('Portfolio unavailable; using illustrative content:', error.message);
  }
}
export async function saveContent(next) {
  const { content } = await api('/api/content', { method: 'PUT', body: JSON.stringify(next) });
  publish(content);
  return content;
}
