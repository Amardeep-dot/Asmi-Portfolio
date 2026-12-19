import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getState, loadContent } from '../src/client/core/store.js';
import { publicProfiles } from '../src/client/data/socials.js';
import { cleanContent } from '../src/server/lib/validation.js';

test('legacy blanks receive public profiles and an explicit editor removal stays hidden', async (t) => {
  const contact = { linkedin: 'https://example.org/profile', instagram: '', whatsapp: '' };
  let content = { projects: [], contact };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ content }));
  await loadContent({ strict: true });
  assert.equal(getState().contact.linkedin, contact.linkedin);
  assert.equal(getState().contact.instagram, publicProfiles.instagram);
  assert.equal(getState().contact.whatsapp, publicProfiles.whatsapp);
  content = cleanContent({ projects: [], contact: { ...contact, profilesConfigured: true } });
  await loadContent({ strict: true });
  assert.equal(getState().contact.whatsapp, '');
  assert.equal(getState().contact.instagram, '');
});
