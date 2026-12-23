// Renders the landscapes in src/img/scenes/. Run `npm run scenes`, open the address it prints,
// pick a scene, and save it. The places themselves are described in scenes.glsl.

import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../../src/img/scenes'), port = 4174;
const types = { '.html': 'text/html; charset=utf-8', '.glsl': 'text/plain; charset=utf-8' };

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  try {
    const save = req.method === 'POST' && path.match(/^\/save\/([a-z-]+\.webp)$/);
    if (save) {
      const parts = [];
      for await (const p of req) parts.push(p);
      await writeFile(join(out, save[1]), Buffer.concat(parts));
      res.end('saved');
      return;
    }
    const file = path === '/' ? '/index.html' : path;
    if (!/^\/[a-z]+\.(html|glsl)$/.test(file)) throw new Error('not here');
    const body = await readFile(join(here, file));
    res.writeHead(200, { 'content-type': types[extname(file)], 'cache-control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
