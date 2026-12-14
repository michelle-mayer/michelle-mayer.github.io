// Dev only. The palette preview integration (./integration.mjs) inlines this into every page's
// <head>, so the palette saved by the toolbar app (./app.ts) is applied before the page paints.
// The app updates it live through `window.__palettePreview.apply()`.
(() => {
  const STORAGE_KEY = 'palette-preview'; // Matches STORAGE_KEY in palettes.ts.

  /** @param {{ css: string } | null} palette */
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
  };

  window.__palettePreview = { apply };

  try {
    apply(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {}
})();
