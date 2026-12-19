import { build } from 'esbuild';
import { readFile, writeFile, mkdir, readdir, rm, copyFile } from 'node:fs/promises';
import { resolve, join, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const outputDir = join(root, 'dist');
const assetsDir = join(root, 'assets');
const clientDir = join(root, 'src/client');
const mime = new Map([
  ['.webp', 'image/webp'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.svg', 'image/svg+xml'],
  ['.ttf', 'font/ttf'],
  ['.woff2', 'font/woff2'],
  ['.txt', 'text/plain; charset=utf-8'],
]);
const assets = Object.create(null);
async function walk(folder) {
  const output = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) output.push(...(await walk(path)));
    else if (entry.isFile()) output.push(path);
  }
  return output.sort();
}
let html = await readFile(join(clientDir, 'pages/index.html'), 'utf8');
for (const match of html.matchAll(/\{\{([a-z-]+)\}\}/g)) {
  const partial = await readFile(join(clientDir, 'components', match[1], 'template.html'), 'utf8');
  html = html.replace(match[0], partial);
}
if (/\{\{[a-z-]+\}\}/.test(html)) throw new Error('Unresolved component template.');
assets['/'] = { mime: 'text/html; charset=utf-8', body: html };
await rm(outputDir, { recursive: true, force: true });
await mkdir(join(outputDir, 'client'), { recursive: true });
await mkdir(join(outputDir, 'server'), { recursive: true });
await mkdir(join(outputDir, '.openai'), { recursive: true });

const client = await build({
  absWorkingDir: root,
  entryPoints: { app: 'src/client/main.js', style: 'src/client/styles/index.css' },
  outdir: 'dist/client',
  bundle: true,
  minify: true,
  sourcemap: false,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  external: ['/assets/*'],
  write: false,
});
for (const file of client.outputFiles) {
  const name = relative(join(outputDir, 'client'), file.path);
  const type = name.endsWith('.css')
    ? 'text/css; charset=utf-8'
    : 'application/javascript; charset=utf-8';
  assets['/' + name] = { mime: type, body: file.text };
  await writeFile(file.path, file.contents);
}
for (const file of await walk(assetsDir)) {
  const type = mime.get(extname(file).toLowerCase());
  if (!type) continue;
  const key = '/assets/' + relative(assetsDir, file).replaceAll('\\', '/');
  const data = await readFile(file);
  assets[key] = { mime: type, base64: data.toString('base64') };
  const destination = join(outputDir, 'client', key.slice(1));
  await mkdir(resolve(destination, '..'), { recursive: true });
  await copyFile(file, destination);
}
// Stable compatibility path for older links and tests; only the new hero references the new asset.
assets['/hero.webp'] = assets['/assets/hero/mountain-landscape.webp'];
await writeFile(join(outputDir, 'client/index.html'), html);
await copyFile(join(root, '.openai/hosting.json'), join(outputDir, '.openai/hosting.json'));

await build({
  absWorkingDir: root,
  entryPoints: ['src/server/index.js'],
  outfile: 'dist/server/index.js',
  bundle: true,
  minify: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  plugins: [
    {
      name: 'portfolio-assets',
      setup(builder) {
        builder.onResolve({ filter: /^portfolio:assets$/ }, () => ({
          path: 'assets',
          namespace: 'portfolio',
        }));
        builder.onLoad({ filter: /.*/, namespace: 'portfolio' }, () => ({
          contents: 'export const ASSETS = ' + JSON.stringify(assets) + ';',
          loader: 'js',
        }));
      },
    },
  ],
});
console.log('Built', Object.keys(assets).length, 'assets plus the Cloudflare Worker.');
