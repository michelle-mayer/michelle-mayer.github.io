// @ts-check
import fs from 'node:fs';

const ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c-4.97 0-9 3.58-9 8s4.03 8 9 8c1.1 0 1.75-.7 1.75-1.55 0-.9-.75-1.3-.75-2.2 0-.95.78-1.75 1.75-1.75H17c2.2 0 4-1.6 4-3.9C21 6.6 17 3.5 12 3.5Z"/><circle cx="7.5" cy="11.5" r="1.1"/><circle cx="10.5" cy="7.8" r="1.1"/><circle cx="15" cy="7.8" r="1.1"/></svg>';

/**
 * Dev-only palette preview. Adds a "Palette preview" app to the Astro dev toolbar for trying
 * other site colors live, and inlines `head-script.js` into every page so the chosen palette, or
 * the default one, is applied before the page paints. Production builds are unaffected.
 * @returns {import('astro').AstroIntegration}
 */
export function palettePreview() {
  return {
    name: 'palette-preview',
    hooks: {
      'astro:config:setup': async ({ command, config, addDevToolbarApp, addWatchFile, injectScript }) => {
        if (command !== 'dev') return;
        // Cache-busted so restarts pick up palette changes; Node caches plain imports for the process.
        const { DEFAULT_SETTINGS, buildPalette } = await import(`./palettes.ts?t=${Date.now()}`);
        const { css, glows } = buildPalette(DEFAULT_SETTINGS);
        const headScript = new URL('src/dev/palette-preview/head-script.js', config.root);
        addWatchFile(headScript);
        addWatchFile(new URL('src/dev/palette-preview/palettes.ts', config.root));
        injectScript('head-inline', fs.readFileSync(headScript, 'utf8').replace('/* default palette */ null', () => JSON.stringify({ css, glows })));
        addDevToolbarApp({
          id: 'palette-preview',
          name: 'Palette preview',
          icon: ICON,
          entrypoint: '/src/dev/palette-preview/app.ts',
        });
      },
    },
  };
}
