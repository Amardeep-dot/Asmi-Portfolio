import http from 'node:http';
import { Readable } from 'node:stream';
import worker from '../dist/server/index.js';

// Development-only in-memory adapters. Never use this server in production.
let record = null;
const files = new Map();
const env = {
  DB: {
    prepare() {
      return {
        first: async () => (record ? { content: record } : null),
        bind: (content) => ({
          run: async () => {
            record = content;
          },
        }),
      };
    },
  },
  BUCKET: {
    put: async (key, data, options) => files.set(key, { body: data, ...options }),
    get: async (key) => files.get(key),
  },
  ADMIN_EMAIL: 'preview-admin@example.invalid',
};
const server = http.createServer(async (request, response) => {
  try {
    const origin = 'http://' + (request.headers.host || 'localhost:3000');
    const headers = new Headers(request.headers);
    // Ensure arbitrary identity headers are never trusted by a development server.
    headers.delete('oai-authenticated-user-id');
    headers.delete('oai-authenticated-user-email');
    if (process.env.ASMI_PREVIEW_ADMIN === '1') {
      headers.set('oai-authenticated-user-id', 'dev-preview');
      headers.set('oai-authenticated-user-email', env.ADMIN_EMAIL);
    }
    const body = ['GET', 'HEAD'].includes(request.method) ? undefined : Readable.toWeb(request);
    const req = new Request(new URL(request.url, origin), {
      method: request.method,
      headers,
      body,
      ...(body ? { duplex: 'half' } : {}),
    });
    const result = await worker.fetch(req, env);
    response.writeHead(result.status, Object.fromEntries(result.headers));
    if (result.body) Readable.fromWeb(result.body).pipe(response);
    else response.end();
  } catch (error) {
    console.error(error);
    response.writeHead(500);
    response.end('Preview error');
  }
});
server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () =>
  console.log('Development preview listening.'),
);
