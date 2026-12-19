import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedUrl, cleanContent, imageFormat } from '../src/server/lib/validation.js';
test('allows HTTPS and internal uploads; rejects scripting protocols and invalid paths', () => {
  assert.equal(allowedUrl('https://example.com/project'), 'https://example.com/project');
  assert.equal(allowedUrl('/media/123.webp'), '/media/123.webp');
  assert.equal(allowedUrl('javascript:alert(1)'), '');
  assert.equal(allowedUrl('/media/../private'), '');
});
test('validates required fields and normalizes values', () => {
  const input = {
    projects: [
      { id: 'p', title: ' Test ', category: 'Branding', description: 'Demo.', demo: true },
    ],
    contact: {},
  };
  const result = cleanContent(input);
  assert.equal(result.projects[0].title, 'Test');
  assert.equal(result.projects[0].demo, true);
  assert.equal(result.contact.linkedin, '');
  assert.throws(() => cleanContent({ projects: [{ title: '' }] }), /needs a title/);
});
test('sniffs supported raster image formats', () => {
  assert.deepEqual(imageFormat(new Uint8Array([255, 216, 255])), {
    mime: 'image/jpeg',
    extension: 'jpg',
  });
  assert.equal(imageFormat(new Uint8Array([1, 2, 3])), null);
});
