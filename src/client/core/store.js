import { defaultProjects } from '../data/projects.js';
import { api } from './api.js';

let state = {
  projects: structuredClone(defaultProjects),
  contact: { email: '', linkedin: '', instagram: '', twitter: '', whatsapp: '', resume: '' },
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
  state = next;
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
