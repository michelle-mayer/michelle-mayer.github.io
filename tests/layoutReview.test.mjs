import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { serveGallery } from './browser/gallery-server.mjs';

function gallery(t) {
  const dir = mkdtempSync(join(tmpdir(), 'layout review '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'index.html'), '<h1>Review</h1>');
  return dir;
}

test('the loopback link renders HTML and its relative screenshot links', async (t) => {
  const dir = gallery(t);
  writeFileSync(join(dir, 'home-360x800.png'), 'example image');
  writeFileSync(join(dir, 'other.txt'), 'not part of the gallery');
  const { server, url } = await serveGallery(dir, 0);
  t.after(() => server.close());
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const page = await fetch(url);
  assert.match(page.headers.get('content-type'), /^text\/html/);
  assert.equal(await page.text(), '<h1>Review</h1>');
  const image = await fetch(new URL('home-360x800.png', url));
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.equal(await image.text(), 'example image');
  assert.equal((await fetch(new URL('other.txt', url))).status, 404);
});

test('repeat reviews reuse the same URL and read the latest run, not another gallery', async (t) => {
  const dir = gallery(t);
  const { server, url } = await serveGallery(dir, 0);
  t.after(() => server.close());
  const { port } = server.address();
  writeFileSync(join(dir, 'index.html'), '<h1>Updated</h1>');
  const reopened = await serveGallery(dir, port);
  assert.equal(reopened.url, url);
  assert.equal(await (await fetch(url)).text(), '<h1>Updated</h1>');
  const other = await serveGallery(gallery(t), port);
  t.after(() => other.server.close());
  assert.notEqual(other.url, url);
  assert.equal(await (await fetch(other.url)).text(), '<h1>Review</h1>');
});

test('the viewer shuts down when idle', { timeout: 3000 }, async (t) => {
  const { server } = await serveGallery(gallery(t), 0, 50);
  t.after(() => { if (server.listening) server.close(); });
  await once(server, 'close');
  assert.equal(server.listening, false);
});
