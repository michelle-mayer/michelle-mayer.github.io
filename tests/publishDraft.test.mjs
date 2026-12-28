import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { publishDraft, reviewDraft } from '../scripts/publish-draft.mjs';

function write(root, file, contents) {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, contents);
}

function sandbox(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'publish-draft-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const draftsRoot = path.join(root, 'drafts');
  const siteRoot = path.join(root, 'site');
  write(draftsRoot, 'src/content/blog/reviews/movie.md', [
    '---',
    'title: "[Draft] A movie"',
    'description: "todo"',
    'coverImage: "../../../images/movie-thumbnail.png"',
    '---',
    '![A chart](../../../images/graphics/chart%20one.svg "Caption")',
    '![Shared](../../../images/shared.png)',
    '![Gone](../../../images/missing.png)',
    '[Another draft](../other.md)',
    '<!-- private note -->',
  ].join('\n'));
  write(draftsRoot, 'src/content/blog/other.md', 'other draft');
  write(draftsRoot, 'src/images/movie-thumbnail.png', 'cover');
  write(draftsRoot, 'src/images/graphics/chart one.svg', '<svg/>');
  write(draftsRoot, 'src/images/shared.png', 'shared');
  write(draftsRoot, 'src/images/unused.png', 'unused');
  write(siteRoot, 'src/images/shared.png', 'shared');
  return { draftsRoot, siteRoot };
}

const posix = (files) => files.map((file) => file.split(path.sep).join('/')).sort();

test('copies a draft and only the images it references to the same paths', (t) => {
  const { draftsRoot, siteRoot } = sandbox(t);
  const result = publishDraft({ draft: 'movie', draftsRoot, siteRoot });

  assert.deepEqual(posix(result.copied), [
    'src/content/blog/reviews/movie.md',
    'src/images/graphics/chart one.svg',
    'src/images/movie-thumbnail.png',
  ]);
  assert.deepEqual(posix(result.skipped), ['src/images/shared.png']);
  assert.deepEqual(result.missing, ['../../../images/missing.png']);
  assert.equal(fs.readFileSync(path.join(siteRoot, 'src/images/graphics/chart one.svg'), 'utf8'), '<svg/>');
  assert.equal(fs.existsSync(path.join(siteRoot, 'src/content/blog/other.md')), false);
  assert.equal(fs.existsSync(path.join(siteRoot, 'src/images/unused.png')), false);
  assert.equal(fs.existsSync(path.join(draftsRoot, 'src/content/blog/reviews/movie.md')), true, 'the private copy is kept');
});

test('a dry run copies nothing', (t) => {
  const { draftsRoot, siteRoot } = sandbox(t);
  const result = publishDraft({ draft: 'reviews/movie.md', draftsRoot, siteRoot, dryRun: true });

  assert.equal(result.copied.length, 3);
  assert.equal(fs.existsSync(path.join(siteRoot, 'src/content/blog')), false);
});

test('refuses to overwrite a published post or a different image', (t) => {
  const { draftsRoot, siteRoot } = sandbox(t);
  write(siteRoot, 'src/images/movie-thumbnail.png', 'a different cover');
  assert.throws(() => publishDraft({ draft: 'movie', draftsRoot, siteRoot }), /differ from the drafts repo/);
  assert.equal(fs.existsSync(path.join(siteRoot, 'src/content/blog/reviews/movie.md')), false);

  fs.rmSync(path.join(siteRoot, 'src/images/movie-thumbnail.png'));
  publishDraft({ draft: 'movie', draftsRoot, siteRoot });
  assert.throws(() => publishDraft({ draft: 'movie', draftsRoot, siteRoot }), /already exists in the site/);
});

test('rejects unknown and ambiguous draft names', (t) => {
  const { draftsRoot, siteRoot } = sandbox(t);
  write(draftsRoot, 'src/content/blog/archive/movie.md', 'another movie');
  assert.throws(() => publishDraft({ draft: 'nope', draftsRoot, siteRoot }), /No draft named/);
  assert.throws(() => publishDraft({ draft: 'movie', draftsRoot, siteRoot }), /more than one draft/);
});

test('flags draft titles, todo descriptions and HTML comments', () => {
  assert.deepEqual(reviewDraft('---\ntitle: "[Draft] Hi"\ndescription: "todo"\n---\n<!-- a -->\n<!-- b -->'), [
    'The title still says [Draft].',
    'The description is still "todo".',
    '2 HTML comment(s) would be published in the page source and llms-full.txt.',
  ]);
  assert.deepEqual(reviewDraft('---\ntitle: "Ready"\ndescription: "Done"\n---\nBody'), []);
});
