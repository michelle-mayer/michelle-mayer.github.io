import assert from 'node:assert/strict';
import test from 'node:test';
import { compareHomepageBlogPosts } from '../src/utils/homepageBlog.ts';

function post(id, pubDate, frontmatter = {}) {
  return {
    id,
    collection: 'blog',
    data: {
      title: id,
      description: id,
      author: 'Test author',
      category: 'tech',
      tags: ['test'],
      pubDate: new Date(pubDate),
      ...frontmatter,
    },
  };
}

function orderedIds(posts) {
  return posts.sort(compareHomepageBlogPosts).map(({ id }) => id);
}

test('posts without featured flags keep newest-publication-first ordering', () => {
  assert.deepEqual(orderedIds([
    post('old', '2026-01-01', { updatedDate: new Date('2026-12-01') }),
    post('new', '2026-03-01'),
    post('middle', '2026-02-01'),
  ]), ['new', 'middle', 'old']);
});

test('an older featured post precedes newer non-featured posts', () => {
  assert.deepEqual(orderedIds([
    post('new', '2026-12-01'),
    post('featured', '2026-01-01', { featured: true }),
  ]), ['featured', 'new']);
});

test('featured ranks sort numerically with lower numbers first', () => {
  assert.deepEqual(orderedIds([
    post('tenth', '2026-12-01', { featured: true, featuredRank: 10 }),
    post('second', '2026-02-01', { featured: true, featuredRank: 2 }),
    post('first', '2026-01-01', { featured: true, featuredRank: 1 }),
  ]), ['first', 'second', 'tenth']);
});

test('ranked featured posts precede unranked featured posts and recent posts', () => {
  assert.deepEqual(orderedIds([
    post('recent', '2026-12-01'),
    post('unranked', '2026-11-01', { featured: true }),
    post('ranked', '2026-01-01', { featured: true, featuredRank: 100 }),
  ]), ['ranked', 'unranked', 'recent']);
});

test('equal featured ranks fall back to newest publication date', () => {
  assert.deepEqual(orderedIds([
    post('old', '2026-01-01', { featured: true, featuredRank: 1 }),
    post('new', '2026-02-01', { featured: true, featuredRank: 1 }),
  ]), ['new', 'old']);
});

test('unranked featured posts fall back to newest publication date', () => {
  assert.deepEqual(orderedIds([
    post('old', '2026-01-01', { featured: true }),
    post('new', '2026-02-01', { featured: true }),
  ]), ['new', 'old']);
});

test('ranks are ignored when featured is false or omitted', () => {
  assert.deepEqual(orderedIds([
    post('old-false', '2026-01-01', { featured: false, featuredRank: 1 }),
    post('old-omitted', '2026-02-01', { featuredRank: 1 }),
    post('new-ranked', '2026-03-01', { featured: false, featuredRank: 100 }),
    post('newest', '2026-04-01'),
    post('featured', '2025-01-01', { featured: true }),
  ]), ['featured', 'newest', 'new-ranked', 'old-omitted', 'old-false']);
});

test('featured posts are selected before applying the seven-post carousel limit', () => {
  const posts = Array.from({ length: 9 }, (_, index) =>
    post(`recent-${index}`, `2026-12-${String(index + 1).padStart(2, '0')}`),
  );
  posts.push(post('featured', '2025-01-01', { featured: true, featuredRank: 1 }));

  assert.deepEqual(orderedIds(posts).slice(0, 7), [
    'featured', 'recent-8', 'recent-7', 'recent-6', 'recent-5', 'recent-4', 'recent-3',
  ]);
});
