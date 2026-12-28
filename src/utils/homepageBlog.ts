import type { CollectionEntry } from 'astro:content';

export function compareHomepageBlogPosts(a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>): number {
  const aFeatured = a.data.featured === true;
  const bFeatured = b.data.featured === true;

  if (aFeatured !== bFeatured) return aFeatured ? -1 : 1;

  if (aFeatured && bFeatured) {
    const aRank = a.data.featuredRank ?? Infinity;
    const bRank = b.data.featuredRank ?? Infinity;
    if (aRank !== bRank) return aRank - bRank;
  }

  return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
}
