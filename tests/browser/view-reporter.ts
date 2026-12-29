import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { FullResult, Reporter, TestCase, TestResult } from 'playwright/types/testReporter';
import { showGallery } from './layout-review.mjs';

const prompts = {
  Bookshelf: 'Can you tell which picks are in a bin? Check the covers, both cats and the space around the arrows.',
  Note: 'The same podcast is open on every screen. Can you read the note and still find the selected record?',
  Photo: 'Compare the first photo to the text around it. The percentage is its width relative to the reading column.',
  Home: 'Check the introduction, illustration and how soon the first article appears.',
  Blog: 'Check the featured card, its title wrap and the amount of preview text.',
  About: 'Check the portrait, line lengths and spacing between sections.',
  Article: 'Compare headings, photos and captions as you scroll through the article.',
};

export type ViewName = keyof typeof prompts;
type View = { width: number; height: number; file: string; label: string; note: string };

function renderRow(title: string, views: View[]) {
  if (!views.length) return '';
  const cards = views.sort((a, b) => a.width - b.width).map((view) => `
    <figure style="--ratio:${view.width / view.height};--width:${view.width}px;--height:${view.height}px">
      <figcaption><b>${view.label}</b> ${view.width} &times; ${view.height}</figcaption>
      <a class="screen" href="${view.file}" target="_blank" rel="noopener">
        <img src="${view.file}" loading="lazy" alt="Open ${view.width} pixel wide PNG">
      </a>
      <small>${view.note.replace(' | ', '<br>')}</small>
    </figure>`).join('');
  return `<h3>${title}</h3><div class="row">${cards}</div>`;
}

export default class ViewReporter implements Reporter {
  private views = new Map<string, View[]>();
  private directory = '';

  onTestEnd(test: TestCase, result: TestResult) {
    const project = test.parent.project();
    if (!project?.use.viewport) return;
    const { width, height } = project.use.viewport;
    for (const { name, body } of result.attachments) {
      if (!body || !Object.hasOwn(prompts, name)) continue;
      this.directory = join(project.outputDir, 'views');
      mkdirSync(this.directory, { recursive: true });
      const file = `${name.toLowerCase()}-${width}x${height}.png`;
      writeFileSync(join(this.directory, file), body);
      const views = this.views.get(name) ?? [];
      const note = result.annotations.find((a) => a.type === name)?.description ?? '';
      const label = project.name === '4k' ? '4K' : project.name.replaceAll('-', ' ');
      this.views.set(name, [...views.filter((v) => v.file !== file), { width, height, file, label, note }]);
    }
  }

  async onEnd(result: FullResult) {
    if (!this.views.size) return;
    const sections = Object.entries(prompts).filter(([name]) => this.views.has(name));
    const report = join(this.directory, 'index.html');
    const links = sections.map(([name]) => `<a href="#${name}">${name}</a>`).join('');
    const content = sections.map(([name, prompt]) => {
      const views = this.views.get(name) ?? [];
      const monitors = renderRow('Monitors', views.filter((v) => v.width > v.height));
      const mobile = renderRow('Phones &amp; tablet', views.filter((v) => v.width <= v.height));
      return `<section id="${name}"><h2>${name}</h2><p>${prompt}</p>${monitors}${mobile}</section>`;
    }).join('');
    writeFileSync(report, `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Layout review | The Scratching Post</title>
<style>
  * { box-sizing: border-box }
  body { margin: auto; padding: 24px 3vw; max-width: 1800px; background: #f8f4ed; color: #3c2920; font: 15px/1.4 system-ui }
  h1,h2 { margin: 0; font: bold 32px Georgia, serif }
  h2 { font-size: 26px }
  h3 { margin: 20px 0 8px; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #873e28 }
  p { margin: 6px 0 18px; color: #72564a }
  nav { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 20px }
  nav a { border: 1px solid #d9c7b5; color: #77361e; padding: 6px 13px; border-radius: 22px; text-decoration: none }
  label { margin-inline-start: auto; align-self: center; cursor: pointer }
  input { accent-color: #873e28 }
  a:focus-visible { outline: 3px solid #b23c19; outline-offset: 2px }
  nav a:hover, nav a[aria-current] { color: white; background: #873e28; border-color: #873e28 }
  section { padding: 20px; background: #fffdf9; border: 1px solid #e7daca; border-radius: 18px }
  .row { display: flex; flex-wrap: wrap; align-items: start; gap: 18px }
  figure { flex: var(--ratio) 1 0; min-width: min(100%, clamp(150px, 190px * var(--ratio), 260px)); margin: 0 }
  figcaption,small { display: block; color: #695346; font-size: 13px; font-variant-numeric: tabular-nums }
  b { display: block; color: #3c2920; font-size: 15px; text-transform: capitalize }
  .screen { display: block; width: min(100%, 560px * var(--ratio)); aspect-ratio: var(--ratio);
    overflow: auto; border-radius: 7px; margin: 10px 0; box-shadow: 0 0 0 1px #dbcab9,0 4px 10px #49240812; cursor: zoom-in }
  @media (forced-colors: none) {
    .screen { --thumb: #aa8b72 }
    .screen:is(:hover, :focus-visible) { --thumb: #82533e }
    .screen::-webkit-scrollbar { width: 6px; height: 6px }
    .screen::-webkit-scrollbar-thumb { background: var(--thumb); border-radius: 6px }
    @supports not selector(::-webkit-scrollbar) {
      .screen { scrollbar-width: thin; scrollbar-color: var(--thumb) transparent }
    }
  }
  img { width: 100%; display: block }
  body:has(:checked) figure { flex: none; width: min(100%, var(--width)) }
  body:has(:checked) .screen { width: 100%; height: min(72vh, var(--height)); cursor: pointer }
  body:has(:checked) img { width: var(--width) }
</style>
<header><h1>The Scratching Post &middot; Layout review</h1>
<p>Chromium &middot; Run ${result.status} &middot; CSS pixels, scaled to fit. Scroll inside a view or click for the original PNG.</p></header>
<nav aria-label="Compare views">${links}<label><input type="checkbox"> Actual size (1:1)</label></nav>
<main>${content}</main>
<script>
  const actualSize = document.querySelector('input');
  function positionScreen(screen) {
    const view = screen.closest('section').id;
    const rightNote = view === 'Note' && screen.scrollWidth > screen.scrollHeight;
    screen.scrollLeft = (screen.scrollWidth - screen.clientWidth) * (rightNote ? 1 : 0.5);
    screen.scrollTop = actualSize.checked && !rightNote && ['Bookshelf', 'Note', 'Photo'].includes(view)
      ? (screen.scrollHeight - screen.clientHeight) / 2 : 0;
  }
  function positionScreens() {
    document.querySelectorAll('section:not([hidden]) .screen').forEach(positionScreen);
  }
  function select() {
    const links = [...document.querySelectorAll('nav a')];
    const active = links.find(link => link.hash === location.hash) || links[0];
    for (const link of links) {
      document.querySelector(link.hash).hidden = link !== active;
      if (link === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    positionScreens();
    scrollTo(0, 0);
  }
  actualSize.addEventListener('change', positionScreens);
  for (const image of document.images) {
    image.addEventListener('load', () => {
      if (actualSize.checked && image.closest('section:not([hidden])')) positionScreen(image.parentElement);
    });
  }
  addEventListener('hashchange', select);
  select();
</script></html>`);
    await showGallery(this.directory);
  }
}
