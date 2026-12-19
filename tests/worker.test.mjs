import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../dist/server/index.js';

function fixture() {
  let record = null;
  const files = new Map();
  const env = {
    ADMIN_EMAIL: 'authorized@example.invalid',
    DB: {
      prepare() {
        return {
          first: async () => (record ? { content: record } : null),
          bind: (value) => ({
            run: async () => {
              record = value;
            },
          }),
        };
      },
    },
    BUCKET: {
      put: async (key, data, options) => files.set(key, { body: data, ...options }),
      get: async (key) => files.get(key),
    },
  };
  const send = (path, options = {}) =>
    worker.fetch(new Request('https://portfolio.test' + path, options), env);
  const admin = {
    'oai-authenticated-user-id': 'test-user',
    'oai-authenticated-user-email': 'authorized@example.invalid',
  };
  const content = {
    projects: [
      {
        id: 'test',
        title: 'Campaign',
        category: 'Marketing',
        description: 'Test campaign.',
        images: [],
      },
    ],
    contact: { email: 'test@example.invalid' },
  };
  return { env, send, admin, content };
}
test('serves assembled templates, CSS, JavaScript, portrait and font assets', async () => {
  const { send } = fixture();
  const response = await send('/');
  assert.equal(response.status, 200);
  const html = await response.text();
  for (const id of [
    'home',
    'work',
    'projects',
    'about',
    'services',
    'contact',
    'navLinks',
    'adminDialog',
  ])
    assert.match(html, new RegExp('id="' + id + '"'));
  assert.doesNotMatch(html, /livingPortrait|asmi-seated|ASCII/);
  assert.match(html, /href="#projects">Case studies/);
  assert.match(html, /class="breeze"/);
  assert.doesNotMatch(html, /\{\{[a-z-]+\}\}/);
  for (const [path, type] of [
    ['/app.js', 'application/javascript'],
    ['/style.css', 'text/css'],
    ['/assets/hero/mountain-landscape.webp', 'image/webp'],
    ['/assets/about/asmi.webp', 'image/webp'],
    ['/assets/fonts/Kanit-Black.ttf', 'font/ttf'],
  ]) {
    const asset = await send(path);
    assert.equal(asset.status, 200);
    assert.match(asset.headers.get('content-type'), new RegExp(type));
    assert.ok((await asset.arrayBuffer()).byteLength > 1000);
  }
  assert.equal((await send('/missing')).status, 404);
});
test('requires trusted authorized admin identity and same origin', async () => {
  const { send, admin, content } = fixture();
  let response = await send('/api/admin', { headers: admin });
  assert.deepEqual(await response.json(), { signedIn: true, authorized: true });
  response = await send('/api/admin', {
    headers: { ...admin, 'oai-authenticated-user-email': 'other@example.invalid' },
  });
  assert.equal((await response.json()).authorized, false);
  response = await send('/api/content', { method: 'PUT', body: JSON.stringify(content) });
  assert.equal(response.status, 403);
  response = await send('/api/content', {
    method: 'PUT',
    headers: { ...admin, origin: 'https://untrusted.test' },
    body: JSON.stringify(content),
  });
  assert.equal(response.status, 403);
});
test('adds, reads, edits and deletes projects with persisted contact data', async () => {
  const { send, admin, content } = fixture();
  const put = (body) =>
    send('/api/content', {
      method: 'PUT',
      headers: { ...admin, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  assert.equal((await put(content)).status, 200);
  assert.equal((await (await send('/api/content')).json()).content.projects[0].title, 'Campaign');
  assert.equal(
    (await put({ ...content, projects: [{ ...content.projects[0], title: 'Edited' }] })).status,
    200,
  );
  let saved = (await (await send('/api/content')).json()).content;
  assert.equal(saved.projects[0].title, 'Edited');
  assert.equal(saved.contact.email, 'test@example.invalid');
  assert.equal((await put({ ...content, projects: [] })).status, 200);
  saved = (await (await send('/api/content')).json()).content;
  assert.equal(saved.projects.length, 0);
});
test('rejects invalid and duplicate project data', async () => {
  const { send, admin, content } = fixture();
  const put = (projects) =>
    send('/api/content', {
      method: 'PUT',
      headers: admin,
      body: JSON.stringify({ ...content, projects }),
    });
  assert.equal(
    (await put([{ ...content.projects[0], images: ['javascript:alert(1)'] }])).status,
    400,
  );
  assert.equal((await put([content.projects[0], content.projects[0]])).status, 400);
  assert.equal((await put([{ title: '' }])).status, 400);
});
test('validates uploaded image and returns stored content only to authorized writers', async () => {
  const { send, admin } = fixture();
  const file = () => {
    const form = new FormData();
    form.append(
      'image',
      new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], { type: 'image/png' }),
      'mock.png',
    );
    return form;
  };
  assert.equal((await send('/api/upload', { method: 'POST', body: file() })).status, 403);
  const upload = await send('/api/upload', { method: 'POST', headers: admin, body: file() });
  assert.equal(upload.status, 200);
  const { url } = await upload.json();
  const read = await send(url);
  assert.equal(read.status, 200);
  assert.equal(read.headers.get('content-type'), 'image/png');
  const bad = new FormData();
  bad.append('image', new Blob(['not an image']), 'bad.png');
  assert.equal(
    (await send('/api/upload', { method: 'POST', headers: admin, body: bad })).status,
    400,
  );
});
