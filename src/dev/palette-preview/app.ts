import { defineToolbarApp } from 'astro/toolbar';
import {
  ACCENT_PRESETS,
  DEFAULT_SETTINGS,
  NEUTRALS,
  STOPS,
  STORAGE_KEY,
  accentScale,
  buildPalette,
  isDefaultSettings,
  paperColors,
  parseSettings,
  presetById,
  type Palette,
  type PaletteSettings,
} from './palettes';

declare global {
  interface Window {
    /** Set by head-script.js, which the palette preview integration inlines into every page. */
    __palettePreview?: { apply(palette: Pick<Palette, 'css' | 'glows'> | null): void };
  }
}

function savedSettings(): PaletteSettings {
  try {
    return parseSettings(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')?.settings);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

const HUE_TRACK = `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `oklch(0.66 0.14 ${i * 30})`).join(', ')})`;
const CREAM_TRACK = `linear-gradient(to right, ${paperColors(0).page}, ${paperColors(1).page})`;

const swatches = (colors: string[], name: string) =>
  colors.map((color, i) => `<i style="background:${color}" title="${name}-${STOPS[i]} ${color}"></i>`).join('');

const TEMPLATE = `
  <div class="pp">
    <div class="pp-head">
      <div>
        <h2>Palette preview</h2>
        <p class="pp-sub">Try new colors on any page. Only this browser sees them.</p>
      </div>
      <button type="button" class="pp-chip" data-compare aria-pressed="false" title="Flip between this palette and the live colors">Compare</button>
    </div>
    <section aria-labelledby="pp-accent">
      <h3 id="pp-accent">Accent</h3>
      <div class="pp-presets">
        ${ACCENT_PRESETS.map((preset) => {
          const scale = accentScale(preset, preset.hue, 1);
          return `<button type="button" class="pp-preset" data-preset="${preset.id}" aria-pressed="false" title="${preset.note}">
            <span class="pp-dots" aria-hidden="true">${[3, 5, 7].map((i) => `<i style="background:${scale[i]}"></i>`).join('')}</span>
            ${preset.name}
          </button>`;
        }).join('')}
      </div>
      <p class="pp-note" data-note></p>
      <label class="pp-slider"><span>Hue</span><input type="range" min="0" max="359" data-hue style="--track: ${HUE_TRACK}"><span class="pp-value" data-hue-out aria-hidden="true"></span></label>
      <label class="pp-slider" title="Lower is more muted. Warm colors fade toward sand and cool ones toward slate."><span>Vividness</span><input type="range" min="40" max="140" step="5" data-vividness><span class="pp-value" data-vividness-out aria-hidden="true"></span></label>
    </section>
    <section aria-labelledby="pp-neutrals">
      <h3 id="pp-neutrals">Neutrals</h3>
      <div class="pp-segments" role="radiogroup" aria-labelledby="pp-neutrals">
        ${NEUTRALS.map((mode) => `<label title="${mode.note}"><input type="radio" name="pp-neutrals" value="${mode.id}"><span>${mode.name}</span></label>`).join('')}
      </div>
    </section>
    <section aria-labelledby="pp-light">
      <h3 id="pp-light">Light mode</h3>
      <label class="pp-switch"><input type="checkbox" role="switch" data-cream><span><b>Cream paper</b> Page, header, footer, and cards</span></label>
      <label class="pp-slider"><span>Creaminess</span><input type="range" min="0" max="100" step="5" data-creaminess style="--track: ${CREAM_TRACK}"><span class="pp-value" data-creaminess-out aria-hidden="true"></span></label>
      <label class="pp-switch"><input type="checkbox" role="switch" data-brown><span><b>Brown text</b> Headings, body copy, and the logo</span></label>
    </section>
    <div class="pp-scales" aria-hidden="true">
      <div class="pp-scale" data-accent-scale></div>
      <div class="pp-scale" data-gray-scale></div>
    </div>
    <p class="pp-contrast" data-contrast title="WCAG contrast ratios. Body text needs at least 4.5."></p>
    <div class="pp-foot">
      <button type="button" class="pp-chip" data-copy>Copy CSS</button>
      <button type="button" class="pp-chip" data-reset title="Back to the default palette">Reset</button>
      <span class="pp-status" role="status" data-status></span>
    </div>
  </div>
`;

const STYLES = `
  .pp { display: grid; gap: 14px; font-size: 13px; line-height: 1.4; }
  .pp h2, .pp h3, .pp p { margin: 0; }
  .pp h2 { color: #fff; font-size: 15px; font-weight: 600; }
  .pp h3 { margin-bottom: 8px; color: #8e919c; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
  .pp-sub, .pp-note, .pp-contrast, .pp-status { color: #8e919c; font-size: 12px; }
  .pp .pp-sub { margin-top: 2px; }
  .pp .pp-note { margin: 8px 0 2px; }
  .pp-head, .pp-foot { display: flex; align-items: center; gap: 8px; }
  .pp-head { align-items: flex-start; justify-content: space-between; gap: 12px; }
  .pp button { font: inherit; color: inherit; cursor: pointer; }
  .pp button:focus-visible, .pp input:focus-visible, .pp-segments input:focus-visible + span { outline: 2px solid #fff; outline-offset: 2px; }
  .pp-chip { padding: 5px 11px; border: 1px solid #343841; border-radius: 999px; background: #1b1e24; white-space: nowrap; }
  .pp-chip:hover:not(:disabled), .pp-preset:hover { border-color: #5d6270; }
  .pp-chip[aria-pressed='true'] { border-color: #fff; background: #fff; color: #13151a; }
  .pp-chip:disabled { cursor: default; opacity: 0.4; }
  .pp-presets { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .pp-preset { display: grid; justify-items: center; gap: 6px; padding: 9px 4px 8px; border: 1px solid #343841; border-radius: 10px; background: #1b1e24; font-size: 11.5px; line-height: 1.2; text-align: center; }
  .pp-preset[aria-pressed='true'] { border-color: #fff; background: #272a33; color: #fff; }
  .pp-dots { display: flex; padding-left: 5px; }
  .pp-dots i { width: 16px; height: 16px; margin-left: -5px; border-radius: 50%; box-shadow: 0 0 0 2px #1b1e24; }
  .pp-preset[aria-pressed='true'] .pp-dots i { box-shadow: 0 0 0 2px #272a33; }
  .pp-slider { display: grid; grid-template-columns: 72px 1fr 40px; align-items: center; gap: 10px; margin-top: 8px; font-size: 12px; }
  .pp-slider:has(input:disabled) { opacity: 0.4; }
  .pp-value { color: #fff; font-variant-numeric: tabular-nums; text-align: right; }
  .pp input[type='range'] { -webkit-appearance: none; appearance: none; width: 100%; height: 8px; margin: 0; border-radius: 999px; background: var(--track); cursor: pointer; }
  .pp input[type='range']:disabled { cursor: default; }
  .pp input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 16px; height: 16px; border: 2px solid #13151a; border-radius: 50%; background: #fff; }
  .pp input[type='range']::-moz-range-thumb { width: 12px; height: 12px; border: 2px solid #13151a; border-radius: 50%; background: #fff; }
  .pp-segments { display: grid; grid-auto-columns: 1fr; grid-auto-flow: column; gap: 2px; padding: 3px; border: 1px solid #343841; border-radius: 10px; background: #1b1e24; }
  .pp-segments label { position: relative; cursor: pointer; }
  .pp-segments input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
  .pp-segments span { display: block; padding: 6px 4px; border-radius: 7px; font-size: 12px; text-align: center; }
  .pp-segments input:checked + span { background: #fff; color: #13151a; font-weight: 600; }
  .pp-switch { display: flex; align-items: center; gap: 10px; margin-top: 10px; color: #8e919c; font-size: 12px; cursor: pointer; }
  .pp-switch b { margin-right: 4px; color: #fff; font-weight: 600; }
  .pp-switch input { -webkit-appearance: none; appearance: none; position: relative; flex: none; width: 30px; height: 18px; margin: 0; border-radius: 999px; background: #343841; cursor: pointer; transition: background-color 0.15s; }
  .pp-switch input::before { content: ''; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: translate 0.15s; }
  .pp-switch input:checked { background: #fff; }
  .pp-switch input:checked::before { background: #13151a; translate: 12px 0; }
  .pp-scales { display: grid; gap: 4px; }
  .pp-scale { display: grid; grid-template-columns: repeat(11, 1fr); height: 14px; overflow: hidden; border-radius: 4px; }
  .pp-contrast b { color: #fff; font-weight: 600; }
  .pp-contrast .pp-low { color: #fbbf24; }
  .pp-status { margin-left: auto; text-align: right; }
`;

export default defineToolbarApp({
  init(canvas, app) {
    let settings = savedSettings();
    let palette = buildPalette(settings);
    let comparing = false;
    let statusTimer = 0;

    const styles = document.createElement('style');
    styles.textContent = STYLES;
    const win = document.createElement('astro-dev-toolbar-window');
    win.setAttribute('placement', 'bottom-right');
    win.style.cssText = 'width: min(380px, calc(100vw - 32px)); max-height: calc(100vh - 88px); overflow-y: auto; padding: 16px;';
    win.innerHTML = TEMPLATE;
    canvas.append(styles, win);

    const find = <T extends Element>(selector: string) => {
      const el = win.querySelector<T>(selector);
      if (!el) throw new Error(`The palette preview is missing ${selector}.`);
      return el;
    };
    const presetButtons = [...win.querySelectorAll<HTMLButtonElement>('[data-preset]')];
    const neutralInputs = [...win.querySelectorAll<HTMLInputElement>('input[name="pp-neutrals"]')];
    const hue = find<HTMLInputElement>('[data-hue]');
    const hueOut = find<HTMLElement>('[data-hue-out]');
    const vividness = find<HTMLInputElement>('[data-vividness]');
    const vividnessOut = find<HTMLElement>('[data-vividness-out]');
    const cream = find<HTMLInputElement>('[data-cream]');
    const creaminess = find<HTMLInputElement>('[data-creaminess]');
    const creaminessOut = find<HTMLElement>('[data-creaminess-out]');
    const brown = find<HTMLInputElement>('[data-brown]');
    const note = find<HTMLElement>('[data-note]');
    const accentStrip = find<HTMLElement>('[data-accent-scale]');
    const grayStrip = find<HTMLElement>('[data-gray-scale]');
    const contrast = find<HTMLElement>('[data-contrast]');
    const compare = find<HTMLButtonElement>('[data-compare]');
    const copy = find<HTMLButtonElement>('[data-copy]');
    const reset = find<HTMLButtonElement>('[data-reset]');
    const status = find<HTMLElement>('[data-status]');

    // Saved even when it matches the live site, so that choice isn't replaced by the defaults.
    const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, css: palette.css, glows: palette.glows }));

    const show = () => {
      window.__palettePreview?.apply(comparing ? null : palette);
      app.toggleNotification(palette.css ? { state: true, level: 'info' } : { state: false });
    };

    const render = () => {
      const preset = presetById(settings.preset);
      const percent = Math.round(settings.vividness * 100);
      const adjusted = settings.hue !== preset.hue || settings.vividness !== 1;
      for (const button of presetButtons) button.setAttribute('aria-pressed', String(button.dataset.preset === preset.id));
      for (const input of neutralInputs) input.checked = input.value === settings.neutrals;
      hue.value = String(settings.hue);
      hue.setAttribute('aria-valuetext', `${settings.hue} degrees`);
      hueOut.textContent = `${settings.hue}°`;
      vividness.value = String(percent);
      vividness.setAttribute('aria-valuetext', `${percent}%`);
      vividnessOut.textContent = `${percent}%`;
      const [muted, full, boosted] = [0.4, 1, 1.4].map((v) => accentScale(preset, settings.hue, v)[6]);
      vividness.style.setProperty('--track', `linear-gradient(to right, ${muted}, ${full} 60%, ${boosted})`);
      const creamPercent = Math.round(settings.creaminess * 100);
      cream.checked = settings.cream;
      creaminess.value = String(creamPercent);
      creaminess.disabled = !settings.cream;
      creaminess.setAttribute('aria-valuetext', `${creamPercent}%`);
      creaminessOut.textContent = `${creamPercent}%`;
      brown.checked = settings.brownText;
      note.textContent = comparing ? 'Showing the live colors. Select Compare again to go back.' : `${preset.note}${adjusted ? ' Adjusted.' : ''}`;
      accentStrip.innerHTML = swatches(palette.accent, 'accent');
      grayStrip.innerHTML = swatches(palette.gray, 'gray');
      contrast.innerHTML = `Contrast: ${palette.checks
        .map(({ label, ratio }) => `${label} <b${ratio < 4.5 ? ' class="pp-low"' : ''}>${ratio.toFixed(1)}</b>`)
        .join(' · ')}`;
      compare.setAttribute('aria-pressed', String(comparing));
      compare.disabled = copy.disabled = !palette.css;
      reset.disabled = isDefaultSettings(settings);
    };

    const update = (next: PaletteSettings) => {
      settings = next;
      palette = buildPalette(settings);
      comparing = false;
      save();
      render();
      show();
    };

    const say = (message: string) => {
      status.textContent = message;
      clearTimeout(statusTimer);
      statusTimer = window.setTimeout(() => (status.textContent = ''), 4000);
    };

    for (const button of presetButtons) {
      button.addEventListener('click', () => {
        const preset = presetById(button.dataset.preset ?? '');
        update({ ...settings, preset: preset.id, hue: preset.hue, vividness: 1 });
      });
    }
    hue.addEventListener('input', () => update({ ...settings, hue: Number(hue.value) }));
    vividness.addEventListener('input', () => update({ ...settings, vividness: Number(vividness.value) / 100 }));
    for (const input of neutralInputs) {
      input.addEventListener('change', () => update({ ...settings, neutrals: NEUTRALS.find((mode) => mode.id === input.value)?.id ?? 'cool' }));
    }
    cream.addEventListener('change', () => update({ ...settings, cream: cream.checked }));
    creaminess.addEventListener('input', () => update({ ...settings, creaminess: Number(creaminess.value) / 100 }));
    brown.addEventListener('change', () => update({ ...settings, brownText: brown.checked }));
    compare.addEventListener('click', () => {
      comparing = !comparing;
      render();
      show();
    });
    reset.addEventListener('click', () => update({ ...DEFAULT_SETTINGS }));
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(palette.snippet);
        say('Copied. It replaces the @theme block in global.css.');
      } catch {
        console.info(palette.snippet);
        say('Copying was blocked, so the CSS is in the browser console.');
      }
    });

    // Keeps other open tabs in step with this one.
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY) return;
      settings = savedSettings();
      palette = buildPalette(settings);
      comparing = false;
      render();
      show();
    });

    // Re-saves in case the palette code changed since this palette was stored.
    save();
    render();
    show();
    if (!window.__palettePreview) say('Reload the page to start the preview.');
  },
});
