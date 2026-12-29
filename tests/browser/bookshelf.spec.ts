import { expect, type Locator, type Page } from 'playwright/test';
import { capture, checkWidth, test } from './views';

async function checkPicks(page: Page, shelf: Locator, touch: boolean) {
  const activate = (button: Locator) => touch ? button.tap() : button.click();
  const picks = shelf.locator('[data-pick]');
  const crated = shelf.locator('.is-crated [data-pick]');
  const total = await picks.count();
  const inBin = await crated.count();
  const bin = shelf.locator('[data-crate]');
  const count = bin.locator('[data-crate-count]');
  const next = bin.locator('[data-crate-next]');
  const prev = bin.locator('[data-crate-prev]');
  const note = page.locator('[data-shelf-note]');
  await expect(bin).toBeVisible({ visible: inBin > 0 });
  expect(total).toBeGreaterThan(0);
  if (inBin > 1) {
    await expect(bin).toBeInViewport({ ratio: 0.99 });
    const targets = await bin.locator('button').evaluateAll((buttons) =>
      buttons.map((button) => {
        const { width, height } = button.getBoundingClientRect();
        return Math.min(width, height);
      }));
    expect(Math.min(...targets), 'Keep both crate arrows tappable').toBeGreaterThanOrEqual(24);
    await expect(prev).toBeDisabled();
    await crated.first().press('ArrowRight');
    await expect(crated.nth(1)).toBeFocused();
    await expect(count).toHaveText(`2 of ${inBin}`);
    await activate(prev);
  }
  for (let i = 0; i < total; i++) {
    const pick = picks.nth(i);
    const position = i - (total - inBin);
    if (position >= 0) {
      await expect(count).toHaveText(`${position + 1} of ${inBin}`);
      await expect(shelf.locator('.is-crated [data-pick][tabindex="0"]')).toHaveCount(1);
    }
    await expect(pick).toHaveJSProperty('tabIndex', 0);
    await expect(pick).toBeInViewport({ ratio: 0.99 });
    const id = await pick.getAttribute('aria-controls');
    if (!id) throw new Error(`Shelf pick ${i + 1} has no note target`);
    await activate(pick);
    await expect(note.locator('article:visible')).toHaveId(id);
    await expect(note.getByRole('heading', { level: 2 })).toBeFocused();
    if (i === total - 1 && (await shelf.getAttribute('data-noun')) === 'podcast') {
      await checkNote(page, note);
    }
    await page.keyboard.press('Escape');
    await expect(note).toBeHidden();
    await expect(pick).toBeFocused();
    if (position >= 0 && inBin > 1) await activate(next);
  }
  if (inBin > 1) {
    await expect(count).toHaveText(`1 of ${inBin}`);
    await expect(crated.first()).toHaveJSProperty('tabIndex', 0);
    await expect(prev).toBeDisabled();
  }
}

async function checkStorefront(page: Page, compact: boolean, monitor: boolean) {
  const layout = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const glass = box('.shop-window');
    const title = box('.shop-sign-board');
    const label = box('#shelf-books .shelf-label-board');
    const books = Array.from(document.querySelectorAll('.book'), (el) => el.getBoundingClientRect());
    const gap = (a: DOMRect, b: DOMRect) =>
      Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);
    return {
      left: glass.left, right: innerWidth - glass.right, width: innerWidth,
      bottom: innerHeight - box('.shop-sill').bottom,
      subtitle: parseFloat(getComputedStyle(document.querySelector('.shop-sign-sub')!).fontSize),
      clearance: Math.min(gap(label, title), ...books.flatMap((book) => [gap(label, book), gap(title, book)])),
    };
  });
  expect(layout.left).toBeCloseTo(layout.right, 0);
  expect(layout.bottom, 'Sill fits below the scaled header').toBeCloseTo(0, 0);
  expect(layout.subtitle).toBeGreaterThanOrEqual(12);
  expect(layout.clearance, 'Keep signs clear of the books and each other').toBeGreaterThan(0);
  if (compact) expect(layout.left).toBe(12);
  if (monitor) expect(layout.left).toBeGreaterThanOrEqual(layout.width * 0.07 - 0.5);
  for (const cat of await page.locator('.shelf-cat').all()) {
    await expect(cat).toBeInViewport({ ratio: 0.99 });
  }
}

async function checkNote(page: Page, note: Locator) {
  const board = note.locator('.note-board');
  const width = await note.evaluate((el) => Math.round(el.getBoundingClientRect().width));
  await capture(page, 'Note', { note: `Last record selected | ${width} px panel` });
  await expect(board).toBeInViewport({ ratio: 0.99 });
  await expect(note.locator('[data-note-close]')).toBeInViewport({ ratio: 0.99 });
  const overflow = await note.locator('[data-note-scroll]').evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow, 'No sideways scrolling inside the note').toBe(0);
  const expected = {
    desktop: { width: 389, text: 15 },
    ultrawide: { width: 700, text: 26.25 },
    '4k': { width: 940, text: 35.25 },
  }[test.info().project.name];
  if (expected === undefined) return;
  expect(width).toBe(expected.width);
  const font = await board.evaluate((el) => parseFloat(getComputedStyle(el).fontSize) * el.currentCSSZoom);
  expect(font).toBeCloseTo(expected.text);
  const frame = await page.locator('.window-frame').evaluate((el) => el.getBoundingClientRect().right);
  const left = await board.evaluate((el) => el.getBoundingClientRect().left);
  expect(left - frame, 'Only the board padding should separate it from the frame').toBeCloseTo(16, 0);
  await expect(page.locator('.facade-right .sconce')).toBeHidden();
}

test('Bookshelf: every book and record can be opened, including overflow', async ({ page, hasTouch }, info) => {
  await page.goto('/bookshelf/');
  await expect(page.locator('[data-shelf][data-on-shelf]')).toHaveCount(2);
  const shelves = page.locator('[data-shelf]');
  const lamp = page.locator('.facade-right .sconce');
  const monitor = ['ultrawide', '4k'].includes(info.project.name);
  if (monitor) await expect(lamp).toBeVisible();
  const targets = await shelves.locator('[data-pick]').evaluateAll((picks) => picks.map((p) => p.getAttribute('aria-controls')));
  const notes = await page.locator('[data-shelf-note] article').evaluateAll((articles) => articles.map((a) => a.id));
  expect(targets.sort()).toEqual(notes.sort());
  const summary = await shelves.evaluateAll((rows) => rows.map((shelf) => {
    const total = shelf.querySelectorAll('[data-pick]').length;
    const inBin = shelf.querySelectorAll('.is-crated').length;
    const name = shelf.getAttribute('data-noun') === 'book' ? 'Books' : 'Records';
    return `${name}: ${total - inBin} out, ${inBin} in bin`;
  }));
  await capture(page, 'Bookshelf', { note: summary.join(' | ') });
  await checkStorefront(page, hasTouch, monitor);
  for (const shelf of await shelves.all()) await checkPicks(page, shelf, hasTouch);
  if (monitor) await expect(lamp).toBeVisible();
  if (info.project.name === 'phone') {
    await test.step('Release covers when the window grows and refill bins when it shrinks', () => checkResize(page));
  }
});

async function checkResize(page: Page) {
  const bins = page.locator('[data-crate]:visible');
  const picks = page.locator('[data-pick]');
  const crated = page.locator('.is-crated [data-pick]');
  const initial = await crated.count();
  await expect(bins).toHaveCount(2);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect.poll(() => crated.count()).toBeLessThan(initial);
  await expect(page.locator('.shelf-item:not(.is-crated) [data-pick][tabindex="-1"]')).toHaveCount(0);
  await expect(picks.first()).toBeInViewport({ ratio: 0.99 });
  await checkWidth(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(bins).toHaveCount(2);
  await expect(crated).toHaveCount(initial);
  await expect(page.locator('.is-crated [data-pick][tabindex="0"]')).toHaveCount(2);
  await checkWidth(page);
}
