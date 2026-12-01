import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { rollup } from 'rollup';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};
const entries = [];
for (const file of (await readdir('dist/client', { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())) {
  const path = join(file.parentPath, file.name);
  const route = path.slice('dist/client'.length).replaceAll('\\', '/');
  const mimeType = mimeTypes[extname(path)];
  if (!mimeType) throw new Error('Unsupported asset: ' + path);
  entries.push([route, [mimeType, (await readFile(path)).toString('base64')]]);
}
entries.sort(([first], [second]) => first.localeCompare(second));
await writeFile('dist/assets.generated.mjs', 'export const assets = new Map(' + JSON.stringify(entries) + ');\n');
await mkdir('dist/server', { recursive: true });
const bundle = await rollup({ input: 'worker.mjs' });
await bundle.write({ file: 'dist/server/index.js', format: 'es' });
await bundle.close();

