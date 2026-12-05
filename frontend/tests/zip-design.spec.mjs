import { test, expect } from 'playwright/test';

// Explicit failure fixtures exercise chrome without reading mutable sources.
// These tests certify UI behavior only; they do not certify backend data.
test.beforeEach(async ({ page }) => {
 await page.route('**/*', async route => {
  const url = new URL(route.request().url());
  if (url.pathname.includes('public-settings')) return route.fulfill({json: {requires_auth: false}});
  if (url.hostname === '127.0.0.1' && url.port === '5419' && !url.pathname.startsWith('/api/')) return route.continue();
  return route.abort('connectionrefused');
 });
});
for (const width of [390, 1440]) {
 test(`archive design renders and stays within ${width}px viewport`, async ({ page }) => {
  await page.setViewportSize({width, height: 900});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.zip-surface')).toBeVisible();
  await expect.poll(() => page.locator('#root').innerText()).not.toBe('');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
  const css = await page.locator('.zip-surface').evaluate(el => getComputedStyle(el).getPropertyValue('--zip-background'));
  expect(css.trim()).not.toBe('');
 });
}
test('language and theme use the existing persistent preferences', async ({page}) => {
 await page.goto('/'); await expect(page.locator('.zip-surface')).toBeVisible();
 const theme=page.getByRole('button',{name:/Change theme|Cambiar tema/});
 const before=await page.locator('html').getAttribute('data-theme');await theme.click();
 await expect(page.locator('html')).not.toHaveAttribute('data-theme',before);
 await page.getByRole('button',{name:/Change language|Cambiar idioma/}).click();
 const lang=await page.evaluate(()=>localStorage.getItem('centinelas_lang'));
 await page.reload();await expect(page.locator('.zip-surface')).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('centinelas_lang'))).toBe(lang);
});

// Glass sidebar: closed by default on a phone, open by default on a desktop, fully hidden when closed.
test('phone sidebar is a closed overlay that opens, shows glass and closes again', async ({page}) => {
 await page.setViewportSize({width: 390, height: 844});
 await page.goto('/'); await expect(page.locator('.zip-surface')).toBeVisible();
 const panel = page.getByRole('complementary');
 await expect(panel).toHaveCount(0);
 await page.getByRole('button', {name: /Open navigation|Abrir navegación/}).click();
 await expect(panel).toBeVisible();
 const glass = await panel.evaluate(el => { const s = getComputedStyle(el); return {blur: s.backdropFilter || s.webkitBackdropFilter, width: el.getBoundingClientRect().width}; });
 expect(glass.blur).toContain('blur');
 expect(glass.width).toBe(390);
 await panel.getByRole('button', {name: /Close navigation|Cerrar navegación/}).click();
 await expect(panel).toHaveCount(0);
 await page.getByRole('button', {name: /Open navigation|Abrir navegación/}).click();
 await page.keyboard.press('Escape');
 await expect(panel).toHaveCount(0);
 await page.getByRole('button', {name: /Open navigation|Abrir navegación/}).click();
 await panel.getByRole('link', {name: /Signals|Señales/}).click();
 await expect(panel).toHaveCount(0);
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
test('desktop sidebar is open by default, hides fully, and keeps its opacity setting', async ({page}) => {
 await page.setViewportSize({width: 1440, height: 900});
 await page.goto('/'); await expect(page.locator('.zip-surface')).toBeVisible();
 const panel = page.getByRole('complementary');
 await expect(panel).toBeVisible();
 await page.getByRole('button', {name: /Sidebar settings|Ajustes de la barra lateral/}).click();
 const slider = page.getByRole('slider');
 await slider.fill('50');
 expect(await page.locator('.zip-surface').evaluate(el => el.style.getPropertyValue('--zip-sidebar-opacity'))).toBe('0.5');
 await page.keyboard.press('Escape');
 await page.getByRole('button', {name: /Close navigation|Cerrar navegación/}).first().click();
 await expect(panel).toHaveCount(0);
 await expect.poll(() => page.evaluate(() => document.querySelector('aside').getBoundingClientRect().right)).toBeLessThanOrEqual(0);
 await page.reload(); await expect(page.locator('.zip-surface')).toBeVisible();
 await expect(page.getByRole('complementary')).toHaveCount(0);
 const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fd-sidebar:centinelas-pr')));
 expect(saved).toEqual({desktopOpen: false, opacity: 0.5});
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
