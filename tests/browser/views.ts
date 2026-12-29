import { expect, test as base, type Locator, type Page } from 'playwright/test';
import type { ViewName } from './view-reporter';

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    // Don't contact third-party services (including comments) from a local test.
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort(),
    );
    await use(page);
  },
});

export async function checkWidth(page: Page) {
  const { content, viewport } = await page.evaluate(async () => {
    await document.fonts.ready;
    const root = document.documentElement;
    return { content: root.scrollWidth, viewport: root.clientWidth };
  });
  expect(viewport, 'Layout viewport should match the emulated screen').toBe(page.viewportSize()?.width);
  expect(content, `Horizontal overflow on ${page.url()}`).toBeLessThanOrEqual(viewport);
}

type CaptureOptions = { fullPage?: boolean; center?: Locator; note?: string };

export async function capture(page: Page, view: ViewName, { fullPage = false, center, note }: CaptureOptions = {}) {
  await page.evaluate(async () => {
    const images = Array.from(document.images).filter((image) => image.getClientRects().length);
    for (const image of images) image.loading = 'eager';
    await Promise.all([document.fonts.ready, ...images.map((image) => image.decode())]);
  });
  await center?.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const body = await page.screenshot({ fullPage, animations: 'disabled', scale: 'css' });
  await test.info().attach(view, { body, contentType: 'image/png' });
  if (note) test.info().annotations.push({ type: view, description: note });
  await checkWidth(page);
}
