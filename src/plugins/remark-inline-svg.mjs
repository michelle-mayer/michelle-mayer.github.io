import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SKIP, visit } from 'unist-util-visit';
import { PRIVATE_DRAFTS_GRAPHICS_DIR } from '../utils/privateDrafts.mjs';

const GRAPHICS_DIR = path.resolve('src/images/graphics');
// Private drafts previewed by `astro dev` keep their graphics in the drafts repo until published.
const GRAPHICS_DIRS = [GRAPHICS_DIR, PRIVATE_DRAFTS_GRAPHICS_DIR];

const listGraphics = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => /\.svg$/i.test(name)).sort() : [];

/**
 * Deterministic digest of every graphic. Passed as a serializable plugin option in
 * `astro.config.mjs` so Astro's Content Layer (`data-store.json`) and incremental build cache
 * invalidate whenever a graphic changes, even though the post's Markdown did not.
 */
export const INLINE_SVG_DIGEST = (() => {
  const hash = crypto.createHash('sha256');
  for (const [index, dir] of GRAPHICS_DIRS.entries()) {
    for (const name of listGraphics(dir)) {
      hash.update(index === 0 ? name : `private/${name}`);
      hash.update(fs.readFileSync(path.join(dir, name)));
    }
  }
  return hash.digest('hex').slice(0, 16);
})();

const isGraphic = (svgPath) =>
  GRAPHICS_DIRS.some((dir) => {
    const relative = path.relative(dir, svgPath);
    return !relative.startsWith('..') && !path.isAbsolute(relative) && !relative.includes(path.sep);
  });

const escapeHtml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * Inlines a graphic from `src/images/graphics/` (or the private drafts repo's copy of that folder)
 * that stands alone in a paragraph, e.g.
 * `![What the graphic shows](../../images/graphics/chart.svg "Optional caption")`.
 * Inline SVG (unlike an <img>) can follow the site's class-based dark mode through its own
 * <style>. The alt text becomes the graphic's accessible name; the title becomes a caption.
 */
export function remarkInlineSvg() {
  return (tree, file) => {
    if (!file.path) return;

    visit(tree, 'paragraph', (node, index, parent) => {
      const image = node.children.length === 1 ? node.children[0] : undefined;
      if (image?.type !== 'image' || !parent || index === undefined) return;

      const svgPath = path.resolve(path.dirname(file.path), decodeURI(image.url));
      if (!/\.svg$/i.test(svgPath) || !isGraphic(svgPath)) {
        return;
      }
      if (!fs.existsSync(svgPath)) {
        throw new Error(`remark-inline-svg: "${image.url}" in ${file.path} does not exist.`);
      }

      const label = image.alt ? `role="img" aria-label="${escapeHtml(image.alt)}"` : 'aria-hidden="true"';
      const svg = fs
        .readFileSync(svgPath, 'utf8')
        .replace(/^[\s\S]*?(?=<svg\b)/, '')
        .replace(/<svg\b/, `<svg ${label}`)
        .trim();
      const caption = image.title ? `<figcaption>${escapeHtml(image.title)}</figcaption>` : '';

      parent.children[index] = {
        type: 'html',
        value: `<figure class="svg-figure"><div class="svg-figure-scroll">${svg}</div>${caption}</figure>`,
      };
      return SKIP;
    });
  };
}
