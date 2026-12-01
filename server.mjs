import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { contact } from './contact.mjs';

await mkdir('.data', { recursive: true });
const sqlite = new DatabaseSync('.data/contact.sqlite');
sqlite.exec('PRAGMA busy_timeout = 5000');
sqlite.exec(await readFile('drizzle/0000_contact.sql', 'utf8'));
if (process.argv.includes('--messages')) {
  console.table(sqlite.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 50').all());
  sqlite.close();
  process.exit(0);
}
const DB = {
  prepare(sql) {
    const statement = sqlite.prepare(sql);
    return {
      bind(...values) {
        return { run: () => ({ meta: { changes: Number(statement.run(...values).changes) } }) };
      },
    };
  },
};
const port = Number(process.env.PORT ?? 4173);
const origin = 'http://127.0.0.1:' + port;
const dev = process.argv.includes('--dev');
const worker = dev ? null : (await import('./dist/server/index.js')).default;
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (dev && url.pathname !== '/api/contact') {
      vite.middlewares(req, res);
      return;
    }
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      ...(hasBody && { body: Readable.toWeb(req), duplex: 'half' }),
    });
    const response = await (dev ? contact(request, DB) : worker.fetch(request, { DB }));
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) await pipeline(Readable.fromWeb(response.body), res);
    else res.end();
  } catch (error) {
    if (!res.headersSent) res.writeHead(500);
    res.end();
    console.error(error.name);
  }
});
const vite = dev ? await (await import('vite')).createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: { server } },
}) : null;
server.listen(port, '127.0.0.1', () => console.log('La Esquina Café · ' + origin));


