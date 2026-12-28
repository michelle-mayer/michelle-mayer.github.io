import assert from 'node:assert/strict';
import test from 'node:test';
import { isPrivateDraftPath, scopeDataStore } from '../src/utils/privateDrafts.mjs';

function fakeStore(entries) {
  const map = new Map(entries.map((entry) => [entry.id, entry]));
  return {
    get: (id) => map.get(id),
    set: (entry) => (map.set(entry.id, entry), true),
    delete: (id) => map.delete(id),
    keys: () => [...map.keys()],
    entries: () => [...map.entries()],
    values: () => [...map.values()],
    clear: () => map.clear(),
    has: (id) => map.has(id),
    // Astro's glob loader also calls internal methods that aren't in the public type.
    addAssetImports() {
      return this;
    },
  };
}

test('identifies entries loaded from the sibling drafts repo', () => {
  assert.equal(isPrivateDraftPath('../scratching-post-drafts/src/content/blog/post.md'), true);
  assert.equal(isPrivateDraftPath('src/content/blog/post.md'), false);
  assert.equal(isPrivateDraftPath(undefined), false);
});

test('each scoped store only lists, clears and owns its own entries', () => {
  const store = fakeStore([
    { id: 'public-post', filePath: 'src/content/blog/public-post.md' },
    { id: 'draft', filePath: '../scratching-post-drafts/src/content/blog/draft.md' },
  ]);
  const isPrivate = (entry) => isPrivateDraftPath(entry?.filePath);
  const publicScope = scopeDataStore(store, (entry) => !isPrivate(entry));
  const privateScope = scopeDataStore(store, isPrivate);

  assert.deepEqual(publicScope.keys(), ['public-post']);
  assert.deepEqual(privateScope.values().map(({ id }) => id), ['draft']);
  assert.deepEqual(privateScope.entries().map(([id]) => id), ['draft']);
  assert.equal(publicScope.addAssetImports(), store, 'other methods still run against the real store');

  privateScope.clear();
  assert.deepEqual(store.keys(), ['public-post']);
});

test('a scoped store skips entries its guard rejects', () => {
  const store = fakeStore([{ id: 'post', filePath: 'src/content/blog/post.md' }]);
  const privateScope = scopeDataStore(store, () => true, (entry) => !store.has(entry.id));

  assert.equal(privateScope.set({ id: 'post', filePath: '../drafts/post.md' }), false);
  assert.equal(store.get('post').filePath, 'src/content/blog/post.md');
  assert.equal(privateScope.set({ id: 'new', filePath: '../drafts/new.md' }), true);
  assert.equal(store.has('new'), true);
});
