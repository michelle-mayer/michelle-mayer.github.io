import { expect, type Locator, type Page } from 'playwright/test';
import { capture, checkWidth, test } from './views';

const paths = { Home: '/', About: '/about/', Blog: '/blog/' };
type Section = keyof typeof paths;

async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  const controls = page.getByRole('banner').locator('a:visible, button:visible');
  const limit = await controls.count();
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
}

async function checkNavigation(page: Page, current: Section, next: Section) {
  // A touch tablet can show the wide header even when the bookshelf uses its portrait layout.
  const mobile = await page.evaluate(() => matchMedia('(max-width: 767px)').matches);
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const toggle = nav.getByRole('button', { name: 'Toggle navigation menu' });
  const drawer = page.locator('#nav-mobile-drawer');
  await expect(drawer).toBeHidden();

  if (mobile) {
    await tabTo(page, toggle);
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(drawer).toBeVisible();
    await checkWidth(page);
    await page.keyboard.press('Tab');
    await expect(drawer.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await toggle.tap();
  } else {
    await expect(toggle).toBeHidden();
  }

  const menu = mobile ? drawer : nav;
  await expect(menu.locator('a[aria-current="page"]')).toHaveText(current);
  const destination = menu.getByRole('link', { name: next, exact: true });
  if (mobile) {
    await destination.tap();
  } else {
    await tabTo(page, destination);
    await page.keyboard.press('Enter');
  }
  await expect(page).toHaveURL(paths[next]);
  await expect(page.getByRole('main')).toBeVisible();
}

for (const [current, next] of [['Home', 'About'], ['About', 'Blog'], ['Blog', 'Home']] as const) {
  test(`${current}: width, focus and navigation to ${next}`, async ({ page }) => {
    const response = await page.goto(paths[current]);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
    await capture(page, current, { fullPage: true });
    await checkNavigation(page, current, next);
  });
}

test('Header: doubling the root font keeps navigation visible and usable', async ({ page }) => {
  await page.goto('/bookshelf/');
  await page.addStyleTag({ content: ':root { font-size: 200% }' });
  await checkWidth(page);
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const toggle = nav.getByRole('button', { name: 'Toggle navigation menu' });
  const drawer = page.locator('#nav-mobile-drawer');
  const gaps = await nav.evaluate((bar) => {
    const boxes = Array.from(bar.querySelectorAll('a, button'), (el) => el.getBoundingClientRect())
      .filter((box) => box.width);
    const brand = bar.querySelector('.logo span')!.getBoundingClientRect();
    return boxes.slice(1).map((box, i) => box.left - Math.max(brand.right, boxes[i].right));
  });
  expect(Math.min(...gaps), 'No header control or wordmark overlaps the next control').toBeGreaterThanOrEqual(0);
  if (await toggle.isVisible()) {
    await tabTo(page, toggle);
    await page.keyboard.press('Enter');
    await expect(drawer).toBeVisible();
    await checkWidth(page);
  }
  const home = page.getByRole('banner').getByRole('link', { name: 'Home', exact: true });
  await tabTo(page, home);
  const font = await home.evaluate((el) => parseFloat(getComputedStyle(el).fontSize) * el.currentCSSZoom);
  expect(font).toBeGreaterThanOrEqual(28);
});

test('Post: follow the featured article and navigate back to Blog', async ({ page, isMobile }) => {
  await page.goto(paths.Blog);
  const link = page.getByRole('region', { name: 'Featured articles' })
    .getByRole('heading', { level: 2 }).first().getByRole('link');
  const title = await link.innerText();
  if (isMobile) await link.tap();
  else await link.click();

  await expect(page.getByRole('article').getByRole('heading', { level: 1 })).toHaveText(title);
  await capture(page, 'Article', { fullPage: true });
  await checkNavigation(page, 'Blog', 'Blog');
});

test('Article photos fit the reading column and keep their aspect ratio', async ({ page }, info) => {
  // Keep a photo-rich example even when the featured post changes.
  await page.goto('/blog/catproductrecommendations/');
  const photos = page.locator('article .prose img:not(.not-prose *)');
  await expect(photos.first()).toBeAttached();
  await capture(page, 'Photo', { center: photos.first() });
  const sizes = await photos.evaluateAll((images) => images.map((image) => {
    const column = image.closest('.prose')?.getBoundingClientRect();
    if (!column || !(image instanceof HTMLImageElement)) throw new Error('Expected an inline photo');
    const box = image.getBoundingClientRect();
    const style = getComputedStyle(image);
    // Measure the photograph, not its optional paper frame.
    const scale = image.currentCSSZoom;
    const width = box.width - scale * (parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
      + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth));
    const height = box.height - scale * (parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
      + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth));
    return {
      width, height, column: column.width, expected: height * image.naturalWidth / image.naturalHeight,
      overflow: Math.max(column.left - box.left, box.right - column.right),
    };
  }));
  const { width, height, column } = sizes[0];
  const readingSize = { desktop: 16, ultrawide: 20, '4k': 22 }[info.project.name];
  if (readingSize) {
    const font = await page.locator('article .prose').evaluate((el) =>
      parseFloat(getComputedStyle(el).fontSize) * el.currentCSSZoom);
    expect(font).toBeCloseTo(readingSize);
    const navFont = await page.locator('.site-nav ul a').first().evaluate((el) =>
      parseFloat(getComputedStyle(el).fontSize) * el.currentCSSZoom);
    expect(navFont, 'Navigation scales with the reading text').toBeCloseTo(font * 14 / 16);
    expect(column / font, 'Maintain the 42em reading column').toBeCloseTo(42, 1);
  }
  info.annotations.push({
    type: 'Photo',
    description: `${Math.round(width)} x ${Math.round(height)} px | ${Math.round(width / column * 100)}% of ${Math.round(column)} px column`,
  });
  for (const [i, size] of sizes.entries()) {
    expect(size.width, `Photo ${i + 1} missing`).toBeGreaterThan(0);
    expect(size.overflow, `Photo ${i + 1} outside column`).toBeLessThanOrEqual(1);
    expect(Math.abs(size.width - size.expected), `Photo ${i + 1} stretched`).toBeLessThanOrEqual(1);
  }
});
