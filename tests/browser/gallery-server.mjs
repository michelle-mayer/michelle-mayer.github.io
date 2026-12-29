import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { lstat, readFile, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const host = '127.0.0.1';
const idleTime = 30 * 60 * 1000;

export async function serveGallery(directory, port = 4323, idleMs = idleTime) {
  const id = createHash('sha256').update(await realpath(directory)).digest('hex');
  const server = createServer(async (req, res) => {
    if (req.headers.host !== `${host}:${req.socket.localPort}` || !['GET', 'HEAD'].includes(req.method)) {
      return res.writeHead(403).end();
    }
    const path = req.url.split('?')[0];
    const html = path === '/' || path === '/index.html';
    if (!html && !/^\/[a-z]+-\d+x\d+\.png$/.test(path)) return res.writeHead(404).end();
    const file = join(directory, html ? 'index.html' : path.slice(1));
    try {
      if (!(await lstat(file)).isFile()) return res.writeHead(404).end();
      const body = req.method === 'HEAD' ? undefined : await readFile(file);
      timer.refresh();
      res.writeHead(200, {
        'Content-Type': html ? 'text/html; charset=utf-8' : 'image/png',
        'Cache-Control': 'no-store',
        'X-Layout-Gallery': id,
      }).end(body);
    } catch (error) {
      if (error.code === 'ENOENT') return res.writeHead(404).end();
      res.writeHead(500).end(`Could not read gallery file: ${error.code}`);
    }
  });

  // Reuse a previous run's viewer only if it serves this exact output directory.
  try {
    await once(server.listen(port, host), 'listening');
  } catch (error) {
    if (error.code !== 'EADDRINUSE') throw error;
    const url = `http://${host}:${port}/`;
    try {
      const existing = await fetch(url, {
        method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(1000),
      });
      if (existing.ok && existing.headers.get('x-layout-gallery') === id) return { url };
    } catch (probeError) {
      // The occupied port may not speak HTTP. Let the OS choose a free one.
      if (!(probeError instanceof TypeError) && probeError.name !== 'TimeoutError') throw probeError;
    }
    await once(server.listen(0, host), 'listening');
  }

  const timer = setTimeout(() => server.close(), idleMs);
  server.once('close', () => clearTimeout(timer));
  const actualPort = server.address().port;
  return { url: `http://${host}:${actualPort}/`, server, alternate: port !== 0 && actualPort !== port };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  serveGallery(process.argv[2]).then(
    ({ url, alternate }) => process.send({ url, alternate }),
    (error) => process.send({ error: error.message }),
  );
}
