import { test, expect, Page, BrowserContext } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Task 1: shopping cart quantities, products and totals (flat)', () => {
  let context: BrowserContext;
  let page: Page;
  let twoBookSum = 0;

  function parseMoney(text: string): number {
    const cleaned = text.replace(/[^0-9,.\s]/g, '').trim().replace(/\s/g, '');
    const lastComma = cleaned.lastIndexOf(',');
    const lastDot = cleaned.lastIndexOf('.');
    const decimalAt = Math.max(lastComma, lastDot);
    const digitsAfter = decimalAt < 0 ? 0 : cleaned.length - decimalAt - 1;
    const value = digitsAfter > 0 && digitsAfter <= 2
      ? cleaned.slice(0, decimalAt).replace(/[,.]/g, '') + '.' + cleaned.slice(decimalAt + 1)
      : cleaned.replace(/[,.]/g, '');
    const parsed = Number(value);
    expect(Number.isFinite(parsed)).toBe(true);
    return parsed;
  }

  async function cartSum(): Promise<number> {
    const prices = await page.locator('.tbl-row > .subtotal').allTextContents();
    expect(prices.length).toBeGreaterThan(0);
    return prices.reduce((sum, p) => sum + parseMoney(p), 0);
  }

  async function cartTotal(): Promise<number> {
    return parseMoney(await page.locator('.order-total > .o-value').innerText());
  }

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({ locale: 'et-EE' });
    page = await context.newPage();
    await page.goto('https://www.kriso.ee/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(/Access restricted|Ligipääs on piiratud/i).first()).toHaveCount(0);
    const consent = page.getByRole('button', { name: /Nõustun/i });
    if (await consent.isVisible().catch(() => false)) await consent.click();
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('homepage identifies Kriso', async () => {
    await expect(page).toHaveTitle(/kriso/i);
  });

  test('search finds multiple Harry Potter products', async () => {
    await page.getByRole('textbox', { name: /Pealkiri|ISBN/i }).first().fill('harry potter');
    await page.getByRole('button', { name: /Search|Otsi/i }).first().click();
    expect(await page.getByRole('link', { name: 'Lisa ostukorvi' }).count()).toBeGreaterThan(5);
  });

  test('first book is added and cart count becomes one', async () => {
    await page.getByRole('link', { name: 'Lisa ostukorvi' }).first().click();
    await expect(page.getByText(/Toode lisati ostukorvi/i)).toBeVisible();
    await expect(page.locator('.cart-products')).toContainText('1');
    await page.locator('.cartbtn-event.back').click();
  });

  test('a different book is added and cart count becomes two', async () => {
    await page.getByRole('link', { name: 'Lisa ostukorvi' }).nth(5).click();
    await expect(page.getByText(/Toode lisati ostukorvi/i)).toBeVisible();
    await expect(page.locator('.cart-products')).toContainText('2');
  });

  test('cart contains two distinct Harry Potter products with correct total', async () => {
    await page.locator('.cartbtn-event.forward').click();
    await expect(page.locator('.order-qty > .o-value')).toContainText('2');
    await expect(page.locator('.tbl-row > .subtotal')).toHaveCount(2);
    const titles = await page.getByRole('link', { name: /Harry Potter/i }).allTextContents();
    expect(new Set(titles.map(t => t.trim()).filter(Boolean)).size).toBeGreaterThan(1);
    twoBookSum = await cartSum();
    expect(twoBookSum).toBeGreaterThan(0);
    expect(await cartTotal()).toBeCloseTo(twoBookSum, 2);
  });

  test('remove first product, verify quantity and updated total', async () => {
    await page.locator('.icon-remove').first().click();
    await expect(page.locator('.order-qty > .o-value')).toContainText('1');
    await expect(page.locator('.tbl-row > .subtotal')).toHaveCount(1);
    const remaining = await cartSum();
    expect(remaining).toBeLessThan(twoBookSum);
    expect(await cartTotal()).toBeCloseTo(remaining, 2);
  });
});
