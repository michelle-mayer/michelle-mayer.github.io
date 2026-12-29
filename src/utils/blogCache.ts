import crypto from 'node:crypto';
import fs from 'node:fs';
import type { CollectionEntry } from 'astro:content';
import { INLINE_SVG_DIGEST } from '../plugins/remark-inline-svg.mjs';

const BLOG_TEMPLATE_DIGEST = (() => {
  const h = crypto.createHash('sha256');
  for (const p of [
    'astro.config.mjs',
    'src/layouts/BlogPost.astro',
    'src/layouts/BaseLayout.astro',
    'src/components/Navigation.astro',
    'src/components/Logo.astro',
    'src/components/Footer.astro',
    'src/theme.config.ts',
    'src/utils/blogCategories.ts',
    'src/data/techTerms.ts',
    'src/plugins/rehype-tech-tooltips.mjs',
    'src/components/SectionNav.astro',
    'src/components/BlogTldr.astro',
    'src/components/AsciiToggle.astro',
    'src/ascii/tagline.ts',
    'src/scripts/section-nav.ts',
    'src/scripts/tech-tooltips.ts',
    'src/scripts/citation-previews.ts',
    'src/scripts/mermaid-zoom.ts',
    'src/styles/global.css',
    'src/plugins/remark-alerts.mjs',
    'src/plugins/remark-highlight.mjs',
    'src/plugins/remark-image-captions.mjs',
    'src/plugins/remark-inline-svg.mjs',
    'src/plugins/rehype-mermaid-a11y.mjs',
    'src/components/scripts/TechTooltipsScript.astro',
    'src/components/scripts/CitationPreviewsScript.astro',
    'src/components/scripts/MermaidZoomScript.astro',
    'src/components/scripts/YouTubeEmbedScript.astro',
  ]) {
    try {
      h.update(fs.readFileSync(p));
    } catch {
      // ignore if path unavailable
    }
  }
  // Graphics are inlined into post HTML, so their contents belong in every post's cache key.
  h.update(INLINE_SVG_DIGEST);
  return h.digest('hex');
})();

export type AdjacentPost = {
  id: string;
  title: string;
  description: string;
} | null;

/**
 * Computes a deterministic cache key for an individual blog post route.
 * Changes when the post body, metadata, adjacent navigation cards, or layout templates change.
 */
export function computeBlogCacheKey(
  post: CollectionEntry<'blog'>,
  nextPost: AdjacentPost,
  prevPost: AdjacentPost
): string {
  const hash = crypto.createHash('sha256');
  hash.update(BLOG_TEMPLATE_DIGEST);
  hash.update(post.id);
  hash.update(post.body || '');
  hash.update(post.data.title || '');
  hash.update(post.data.description || '');
  hash.update(post.data.category);
  hash.update(String(post.data.pubDate?.valueOf() || ''));
  hash.update(String(post.data.updatedDate?.valueOf() || ''));
  hash.update((post.data.tags || []).join(','));
  hash.update(post.data.coverImage ? JSON.stringify(post.data.coverImage) : '');
  hash.update(post.data.coverImageAlt || '');
  hash.update(post.data.disclaimer || '');
  hash.update(JSON.stringify(post.data.tldr ?? null));
  hash.update(
    JSON.stringify([
      post.data.showSections ?? null,
      post.data.sectionNav ?? null,
      post.data.sectionDepth ?? null,
      post.data.sections ?? null,
    ])
  );
  hash.update(nextPost ? `${nextPost.id}:${nextPost.title}` : 'none');
  hash.update(prevPost ? `${prevPost.id}:${prevPost.title}` : 'none');
  return hash.digest('hex');
}
