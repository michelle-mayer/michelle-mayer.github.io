// Palettes for the dev-only palette preview (./app.ts). New accents are built in OKLCH on the
// lightness curve of the current lavender scale, so any hue keeps the site's text contrast.

/** localStorage key for the saved preview. head-script.js reads the same key. */
export const STORAGE_KEY = 'palette-preview';

export const STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export type NeutralMode = 'cool' | 'warm';

export interface PaletteSettings {
  preset: string;
  /** OKLCH hue of the accent's 500 stop. */
  hue: number;
  /** Chroma multiplier, from 0.4 to 1.4. */
  vividness: number;
  neutrals: NeutralMode;
  /** Light mode: a cream page, header, and footer, with cream-white cards. */
  cream: boolean;
  /** How creamy the paper is, from 0 (ivory) to 1 (buttery). */
  creaminess: number;
  /** Light mode: brown in place of near-black text. */
  brownText: boolean;
}

export interface AccentPreset {
  id: string;
  name: string;
  note: string;
  hue: number;
  /** Hue change from the 50 stop to the 950 stop, so light tints and dark shades can lean apart. */
  drift: number;
  /** Peak chroma, at the 600 stop. */
  chroma: number;
  /** Hue offsets of the secondary glow tints, the `blush` and `sky` slots in AmbientGlow.astro. */
  companions: readonly [number, number];
}

export interface Palette {
  /** CSS that retints the page, or '' when the settings match the live site. */
  css: string;
  /** Glow RGB triples from AmbientGlow.astro, mapped to their replacements. */
  glows: Record<string, string>;
  accent: string[];
  /** The gray scale as light mode uses it. */
  gray: string[];
  /** WCAG contrast of accent and muted text colors on their usual backgrounds. */
  checks: { label: string; ratio: number }[];
  /** The palette as CSS for global.css. */
  snippet: string;
}

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { id: 'lavender', name: 'Lavender', note: 'The current site accent.', hue: 292, drift: 0, chroma: 0.156, companions: [54, -62] },
  { id: 'wine', name: 'Bookshop wine', note: 'The Bookshelf shopfront and awning.', hue: 12, drift: 6, chroma: 0.135, companions: [-22, 50] },
  { id: 'terracotta', name: 'Terracotta', note: 'The clay plant pot in the Bookshelf window.', hue: 42, drift: -14, chroma: 0.14, companions: [-28, 40] },
  { id: 'brass', name: 'Brass', note: 'The Bookshelf sconces and gold lettering.', hue: 74, drift: -26, chroma: 0.12, companions: [-42, 26] },
];

export const NEUTRALS: readonly { id: NeutralMode; name: string; note: string }[] = [
  { id: 'cool', name: 'Cool gray', note: "Tailwind's blue-gray, as on the site now." },
  { id: 'warm', name: 'Warm gray', note: 'Borders, muted text, and dark mode lean warm instead of blue.' },
];

/** Where the preview starts, and what Reset returns to. */
export const DEFAULT_SETTINGS: PaletteSettings = {
  preset: 'terracotta',
  hue: 31,
  vividness: 1,
  neutrals: 'warm',
  cream: true,
  creaminess: 0.3,
  brownText: true,
};

export const isDefaultSettings = (settings: PaletteSettings) =>
  (Object.keys(DEFAULT_SETTINGS) as (keyof PaletteSettings)[]).every((key) => settings[key] === DEFAULT_SETTINGS[key]);

/** The live accent scale in global.css. */
const LAVENDER = ['#f7f6fe', '#efecff', '#e0daff', '#c9bffc', '#b1a2f2', '#9c89e6', '#775dc5', '#654bad', '#503c8a', '#3f316c', '#241b41'];
/** Lavender's OKLCH lightness per stop, and its chroma relative to the 600 stop. */
const ACCENT_L = [0.976, 0.951, 0.905, 0.834, 0.755, 0.685, 0.555, 0.491, 0.419, 0.36, 0.255];
const ACCENT_CHROMA = [0.07, 0.17, 0.33, 0.54, 0.73, 0.87, 1, 0.96, 0.8, 0.63, 0.44];

const TAILWIND_GRAY = ['#f9fafb', '#f3f4f6', '#e5e7eb', '#d1d5dc', '#99a1af', '#6a7282', '#4a5565', '#364153', '#1e2939', '#101828', '#030712'];
/** Tailwind's gray lightness, with a low warm chroma in place of its blue tint. */
const GRAY_L = [0.985, 0.967, 0.928, 0.872, 0.707, 0.551, 0.446, 0.373, 0.278, 0.21, 0.13];
const WARM_GRAY_CHROMA = [0.003, 0.005, 0.007, 0.01, 0.015, 0.018, 0.019, 0.019, 0.018, 0.017, 0.013];
const WARM_GRAY_HUE = 62;
/** Brown text for the 500 to 950 gray stops, a touch lighter than the ink on the Bookshelf page (#3b2a1e). */
const BROWN_TEXT_OKLCH: readonly Oklch[] = [
  [0.515, 0.032, 58],
  [0.465, 0.042, 56],
  [0.41, 0.048, 54],
  [0.355, 0.05, 52],
  [0.32, 0.048, 52],
  [0.255, 0.04, 50],
];

/** Tailwind's pastels behind the About page's interest chips (AboutView.astro). */
const CHIP_PASTELS = {
  rose: 'oklch(96.9% 0.015 12.422)',
  sky: 'oklch(97.7% 0.013 236.62)',
  emerald: 'oklch(97.9% 0.021 166.113)',
  violet: 'oklch(96.9% 0.016 293.756)',
};

/** AmbientGlow.astro `TINTS`, with each color's OKLCH lightness and chroma. */
const GLOW_TINTS = [
  { name: 'lavender', light: '167, 139, 250', dark: '139, 92, 246', lightLc: [0.709, 0.159], darkLc: [0.606, 0.219] },
  { name: 'blush', light: '249, 168, 212', dark: '168, 85, 150', lightLc: [0.823, 0.11], darkLc: [0.572, 0.136] },
  { name: 'sky', light: '125, 211, 252', dark: '56, 189, 248', lightLc: [0.828, 0.101], darkLc: [0.754, 0.139] },
] as const;

/** Typography plugin colors, which are compiled to fixed values rather than gray variables. */
const PROSE_COLORS: readonly [name: string, light: string, dark: string][] = [
  ['body', 'gray-700', 'gray-300'],
  ['headings', 'gray-900', 'white'],
  ['lead', 'gray-600', 'gray-400'],
  ['links', 'gray-900', 'white'],
  ['bold', 'gray-900', 'white'],
  ['counters', 'gray-500', 'gray-400'],
  ['bullets', 'gray-300', 'gray-600'],
  ['hr', 'gray-200', 'gray-700'],
  ['quotes', 'gray-900', 'gray-100'],
  ['quote-borders', 'gray-200', 'gray-700'],
  ['captions', 'gray-500', 'gray-400'],
  ['kbd', 'gray-900', 'white'],
  ['code', 'gray-900', 'white'],
  ['pre-code', 'gray-200', 'gray-300'],
  ['th-borders', 'gray-300', 'gray-600'],
  ['td-borders', 'gray-200', 'gray-700'],
];

type Oklch = readonly [l: number, c: number, h: number];

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

function oklchToLinearRgb([l, c, h]: Oklch) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const lms = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b];
  const [x, y, z] = lms.map((v) => v ** 3);
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
}

const inGamut = (rgb: number[]) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/** sRGB channels (0 to 255), lowering chroma at the same lightness and hue until the color fits. */
function toRgb([l, c, h]: Oklch) {
  let rgb = oklchToLinearRgb([l, c, h]);
  if (!inGamut(rgb)) {
    let [low, high] = [0, c];
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (inGamut(oklchToLinearRgb([l, mid, h]))) low = mid;
      else high = mid;
    }
    rgb = oklchToLinearRgb([l, low, h]);
  }
  return rgb.map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255));
}

const toHex = (color: Oklch) => `#${toRgb(color).map((v) => v.toString(16).padStart(2, '0')).join('')}`;

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const WARM_GRAY = GRAY_L.map((l, i) => toHex([l, WARM_GRAY_CHROMA[i], WARM_GRAY_HUE]));
const BROWN_TEXT = BROWN_TEXT_OKLCH.map(toHex);

const paperOklch = (creaminess: number): Oklch => [0.985 - 0.042 * creaminess, 0.008 + 0.036 * creaminess, 80];

/** Light-mode paper: `page` for the body, header, and footer, and `surface` for cards. */
export function paperColors(creaminess: number) {
  return {
    page: toHex(paperOklch(creaminess)),
    surface: toHex([0.996 - 0.012 * creaminess, 0.004 + 0.012 * creaminess, 85]),
  };
}

/**
 * Light-mode gray-50 to gray-300 for cream paper: fills, hovers, and borders. Tailwind's grays
 * step down from white, so on cream they'd be lighter than the page and read as stark white.
 * These keep the same steps below the page that the originals sit below white.
 */
function paperGrays(creaminess: number) {
  const [l, c, h] = paperOklch(creaminess);
  return [0.015, 0.033, 0.072, 0.128].map((step, i) => toHex([l - step, c + 0.004 * (i + 1), h - 3 * i]));
}

export const presetById = (id: string) => ACCENT_PRESETS.find((preset) => preset.id === id) ?? ACCENT_PRESETS[0];

/** Hues that muted colors fade toward: sand for reds through yellows, slate for blues. */
const SAND_HUE = 70;
const SLATE_HUE = 265;

const toAb = (c: number, h: number) => [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];

/** 1 for hues near sand, falling to 0 for blues. */
const warmthOf = (hue: number) => (1 + Math.cos(((hue - SAND_HUE) * Math.PI) / 180)) / 2;

/**
 * Above 100%, vividness scales chroma. Below it, colors blend toward a soft sand or slate of
 * their own temperature. Fading to plain gray instead turns warm colors dusty pink, mauve, or
 * khaki, which reads cool next to warm grays and cream paper.
 */
function applyVividness([l, c, h]: Oklch, vividness: number, warmth: number): Oklch {
  if (vividness >= 1) return [l, c * vividness, h];
  const [va, vb] = toAb(c, h);
  const [sa, sb] = toAb(c * 0.5, SAND_HUE);
  const [ga, gb] = toAb(c * 0.2, SLATE_HUE);
  const a = vividness * va + (1 - vividness) * (warmth * sa + (1 - warmth) * ga);
  const b = vividness * vb + (1 - vividness) * (warmth * sb + (1 - warmth) * gb);
  return [l, Math.hypot(a, b), (Math.atan2(b, a) * 180) / Math.PI];
}

export function accentScale(preset: AccentPreset, hue: number, vividness: number) {
  if (preset.id === 'lavender' && hue === preset.hue && vividness === 1) return [...LAVENDER];
  const warmth = warmthOf(hue);
  return ACCENT_L.map((l, i) =>
    toHex(applyVividness([l, preset.chroma * ACCENT_CHROMA[i], hue + preset.drift * (i / 10 - 0.5)], vividness, warmth)),
  );
}

/** Saved settings, falling back to the defaults when nothing is saved and field by field when invalid. */
export function parseSettings(value: unknown): PaletteSettings {
  if (typeof value !== 'object' || !value) return { ...DEFAULT_SETTINGS };
  const saved = value as Partial<Record<keyof PaletteSettings, unknown>>;
  const preset = presetById(String(saved.preset));
  const { hue, vividness, neutrals, cream, creaminess, brownText } = saved;
  // Earlier versions saved a cream page as a third neutrals option.
  const legacyPaper = neutrals === 'paper';
  return {
    preset: preset.id,
    hue: typeof hue === 'number' && Number.isFinite(hue) ? ((Math.round(hue) % 360) + 360) % 360 : preset.hue,
    vividness: typeof vividness === 'number' && Number.isFinite(vividness) ? Math.min(1.4, Math.max(0.4, vividness)) : 1,
    neutrals: legacyPaper ? 'warm' : (NEUTRALS.find((mode) => mode.id === neutrals)?.id ?? 'cool'),
    cream: legacyPaper || cream === true,
    creaminess: typeof creaminess === 'number' && Number.isFinite(creaminess) ? Math.min(1, Math.max(0, creaminess)) : DEFAULT_SETTINGS.creaminess,
    brownText: brownText === true,
  };
}

export function buildPalette(settings: PaletteSettings): Palette {
  const preset = presetById(settings.preset);
  const { hue, vividness, neutrals, cream, creaminess, brownText } = settings;
  const accent = accentScale(preset, hue, vividness);
  const liveAccent = accent.every((color, i) => color === LAVENDER[i]);
  const warm = neutrals === 'warm';
  const baseGray = warm ? WARM_GRAY : TAILWIND_GRAY;
  const paper = cream ? paperColors(creaminess) : null;
  const paperFills = cream ? paperGrays(creaminess) : null;
  const gray = [...(paperFills ?? baseGray.slice(0, 4)), baseGray[4], ...(brownText ? BROWN_TEXT : baseGray.slice(5))];
  const page = paper?.page ?? '#ffffff';
  const checks = [
    { label: 'Links', ratio: contrast(accent[7], page) },
    { label: 'Hover', ratio: contrast(accent[6], page) },
    { label: 'Muted text', ratio: contrast(gray[5], page) },
    { label: 'Dark mode', ratio: contrast(accent[5], baseGray[9]) },
  ];
  const liveNeutrals = !warm && !cream && !brownText;
  if (liveAccent && liveNeutrals) return { css: '', glows: {}, accent, gray, checks, snippet: '' };

  const hues = [hue, hue + preset.companions[0], hue + preset.companions[1]];
  const warmth = warmthOf(hue);
  const glowColors = GLOW_TINTS.map((tint, i) => ({
    name: tint.name,
    light: toRgb(applyVividness([tint.lightLc[0], tint.lightLc[1], hues[i]], vividness, warmth)).join(', '),
    dark: toRgb(applyVividness([tint.darkLc[0], tint.darkLc[1], hues[i]], vividness, warmth)).join(', '),
  }));
  const glows: Record<string, string> = liveAccent
    ? {}
    : Object.fromEntries(GLOW_TINTS.flatMap((tint, i) => [[tint.light, glowColors[i].light], [tint.dark, glowColors[i].dark]]));

  const rootVars = [
    ...(liveAccent ? [] : accent.map((color, i) => `--color-accent-${STOPS[i]}: ${color};`)),
    ...(warm ? [...baseGray.map((color, i) => `--color-gray-${STOPS[i]}: ${color};`), `--color-slate-900: ${baseGray[9]};`] : []),
  ];
  // Light mode only: dark mode uses the dark grays as backgrounds and white for text.
  const lightGrays = [...(paperFills ? paperFills.map((color, i) => [i, color] as const) : []), ...(brownText ? BROWN_TEXT.map((color, i) => [i + 5, color] as const) : [])];
  // On cream, the pastel chips blend into the paper so they don't sit lighter than the page.
  const chipVars = paperFills ? Object.entries(CHIP_PASTELS).map(([name, color]) => `--color-${name}-50: color-mix(in oklab, ${color} 55%, ${paperFills[1]});`) : [];
  const lightVars = [
    ...lightGrays.map(([i, color]) => `--color-gray-${STOPS[i]}: ${color};`),
    ...chipVars,
    ...(brownText ? [`--color-slate-900: ${BROWN_TEXT[4]};`] : []),
    ...(paper ? [`--color-white: ${paper.surface};`, `--color-paper: ${paper.page};`] : []),
  ];
  // Theme variables live in `@layer theme`, so these unlayered rules win. Rules that replace
  // component styles use `:root` or `!important` to outrank the originals.
  const css: string[] = [];
  if (rootVars.length) css.push(`:root { ${rootVars.join(' ')} }`);
  if (lightVars.length) css.push(`:root:not(.dark) { ${lightVars.join(' ')} }`);
  if (!liveAccent) {
    const blush = toHex(applyVividness([0.823, 0.11, hues[1]], vividness, warmth));
    const blushPale = toHex(applyVividness([0.899, 0.059, hues[1]], vividness, warmth));
    css.push(
      `:root .border-beam-card::before { background: conic-gradient(from var(--border-beam-angle), transparent 0deg, transparent 45deg, var(--color-accent-200) 75deg, var(--color-accent-500) 95deg, ${blush} 115deg, ${blushPale} 130deg, transparent 155deg, transparent 360deg); }`,
      ':root.dark .card-link { background: color-mix(in oklab, var(--color-accent-500) 18%, transparent) !important; }',
      ':root.dark .card-link:hover { background: color-mix(in oklab, var(--color-accent-500) 30%, transparent) !important; }',
      // Blog category covers from blogCategories.ts that use the lavender family.
      '[class~="from-[#ddd6fe]"] { --tw-gradient-from: var(--color-accent-200); --tw-gradient-via: var(--color-accent-400); --tw-gradient-to: var(--color-accent-800); }',
      '[class~="to-[#a78bfa]"] { --tw-gradient-to: var(--color-accent-400); }',
    );
  }
  css.push(
    ':root .blog-tldr { --tldr-border: color-mix(in oklab, var(--color-accent-200) 45%, var(--color-gray-200)) !important; --tldr-muted: color-mix(in oklab, var(--color-gray-500), var(--color-gray-600)) !important; background: var(--color-white) !important; }',
    ':root.dark .blog-tldr { --tldr-border: color-mix(in oklab, var(--color-accent-900) 55%, var(--color-gray-800)) !important; --tldr-muted: color-mix(in oklab, var(--color-gray-400) 60%, var(--color-gray-300)) !important; background: color-mix(in oklab, var(--color-gray-900) 55%, var(--color-gray-800)) !important; }',
  );
  if (!liveNeutrals) {
    // Tech term tooltips (TechTooltipsScript.astro) hard-code white and cool grays in light mode.
    css.push(
      ':root:not(.dark) .tech-tooltip-bubble { background-color: color-mix(in oklab, var(--color-white) 97%, transparent) !important; color: var(--color-gray-900) !important; }',
      ':root:not(.dark) .tech-tooltip-bubble .tech-tooltip-arrow { border-top-color: color-mix(in oklab, var(--color-white) 97%, transparent) !important; }',
      ':root:not(.dark) .tech-tooltip-bubble > span:first-child { border-bottom-color: color-mix(in oklab, var(--color-gray-200) 90%, transparent) !important; }',
      ':root:not(.dark) .tech-tooltip-bubble > span:first-child > span:first-child > span:nth-child(2) { color: var(--color-gray-800) !important; }',
      ':root:not(.dark) .tech-tooltip-bubble > span:nth-child(2) { color: var(--color-gray-600) !important; }',
    );
  }
  if (warm || brownText) {
    const prose = (theme: 1 | 2) => PROSE_COLORS.map((row) => `--tw-prose-${row[0]}: var(--color-${row[theme]});`).join(' ');
    css.push(
      `:root .prose, :root .log-prose { ${prose(1)} --tw-prose-pre-bg: var(--color-gray-800); }`,
      `:root.dark .prose, :root.dark .log-prose { ${prose(2)} --tw-prose-pre-bg: rgb(0 0 0 / 50%); }`,
    );
  }
  if (paper) {
    css.push(`:root:not(.dark) :is(body, header, footer, #nav-mobile-drawer).bg-white { background-color: ${paper.page}; }`);
  }

  const adjusted = hue !== preset.hue || vividness !== 1;
  const label = adjusted ? `${preset.name}, hue ${hue}, ${Math.round(vividness * 100)}% vividness` : preset.name;
  const snippet = [
    `/* Site accent (${label}). Every \`accent-*\` utility reads from this scale; retint it here. */`,
    '@theme {',
    ...accent.map((color, i) => `  --color-accent-${STOPS[i]}: ${color};`),
    ...(warm ? ['', "  /* Warm neutrals in place of Tailwind's blue-gray. */", ...baseGray.map((color, i) => `  --color-gray-${STOPS[i]}: ${color};`)] : []),
    ...(paper
      ? [
          '',
          '  /* Cream paper: `paper` for the page, header, and footer, and `surface` for cards, in place of white. */',
          `  --color-paper: ${paper.page};`,
          `  --color-surface: ${paper.surface};`,
        ]
      : []),
    '}',
    ...(lightGrays.length
      ? [
          '',
          `/* Light mode: ${[paperFills && 'cream fills and borders for gray-50 to gray-300 and the About interest chips', brownText && 'brown text for gray-500 to gray-950'].filter(Boolean).join(', and ')}. Dark mode keeps its usual grays. */`,
          ':root:not(.dark) {',
          ...lightGrays.map(([i, color]) => `  --color-gray-${STOPS[i]}: ${color};`),
          ...chipVars.map((line) => `  ${line}`),
          '}',
        ]
      : []),
    ...(liveAccent
      ? []
      : [
          '',
          '/* AmbientGlow.astro TINTS:',
          ...glowColors.map((tint) => `  ${tint.name}: { light: '${tint.light}', dark: '${tint.dark}' },`),
          '*/',
          '/* blogCategories.ts covers: tech `from-accent-200 via-accent-400 to-accent-800`; personal ends `to-accent-400`. */',
        ]),
  ].join('\n');

  return { css: css.join('\n'), glows, accent, gray, checks, snippet };
}
