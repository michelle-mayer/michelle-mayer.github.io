// Dev only. The palette preview integration (./integration.mjs) inlines this into every page's
// <head>, filling in the default palette, so the palette saved by the toolbar app (./app.ts), or
// the default when none is saved, is applied before the page paints. The app updates it live
// through `window.__palettePreview.apply()`.
(() => {
  const STORAGE_KEY = 'palette-preview'; // Matches STORAGE_KEY in palettes.ts.
  const GLOW = '.ambient-atmosphere';
  const ORIGINAL = 'data-palette-original';
  /** @type {[string, string][]} */
  let glows = [];

  // AmbientGlow.astro tints its glows with inline `rgba()` values, so swap those in place.
  /** @param {Element} el */
  const retint = (el) => {
    const original = el.getAttribute(ORIGINAL) ?? el.getAttribute('style') ?? '';
    el.setAttribute(ORIGINAL, original);
    el.setAttribute('style', glows.reduce((style, [from, to]) => style.replaceAll(`rgba(${from},`, `rgba(${to},`), original));
  };

  /** @param {{ css: string, glows: Record<string, string> } | null} palette */
  const apply = (palette) => {
    let style = document.getElementById('palette-preview');
    if (palette?.css) {
      if (!style) {
        style = document.createElement('style');
        style.id = 'palette-preview';
        document.head.append(style);
      }
      style.textContent = palette.css;
    } else {
      style?.remove();
    }
    glows = Object.entries(palette?.glows ?? {});
    document.querySelectorAll(GLOW).forEach(retint);
  };

  window.__palettePreview = { apply };

  let saved = /* default palette */ null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') ?? saved;
  } catch {}
  apply(saved);
  if (!glows.length) return;

  // Retint glows as the parser adds them, before the first paint.
  const observer = new MutationObserver((records) => {
    for (const { addedNodes } of records) {
      for (const node of addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(GLOW)) retint(node);
        node.querySelectorAll(GLOW).forEach(retint);
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => observer.disconnect(), { once: true });
})();
