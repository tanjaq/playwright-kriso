import { test, expect, Page, BrowserContext } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Task 1: keyword and ISBN search (flat)', () => {
  let context: BrowserContext;
  let page: Page;

  async function search(keyword: string): Promise<void> {
    await page.getByRole('textbox', { name: /Pealkiri|ISBN/i }).first().fill(keyword);
    await page.getByRole('button', { name: /Search|Otsi/i }).first().click();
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

  test('homepage identifies Kriso bookshop', async () => {
    await expect(page).toHaveTitle(/kriso/i);
  });

  test('unknown keyword xqzwmfkj displays no results', async () => {
    await search('xqzwmfkj');
    await expect(page.getByText(
      /Teie poolt sisestatud märksõnale vastavat raamatut ei leitud/i
    )).toBeVisible();
    await expect(page.getByRole('link', { name: 'Lisa ostukorvi' })).toHaveCount(0);
  });

  test('tolkien returns several products containing the keyword', async () => {
    await search('tolkien');
    const matchingTitles = page.getByRole('link', { name: /tolkien/i });
    expect(await matchingTitles.count()).toBeGreaterThan(1);
    await expect(matchingTitles.first()).toBeVisible();

    // Each result represented by a list item with an add-to-cart action must
    // contain the keyword in its title or description (not just the search box).
    const resultItems = page.getByRole('listitem').filter({
      has: page.getByRole('link', { name: 'Lisa ostukorvi' })
    });
    expect(await resultItems.count()).toBeGreaterThan(1);
    for (const item of await resultItems.all()) {
      expect(await item.innerText()).toMatch(/tolkien/i);
    }
  });

  test('ISBN 9780307588371 finds Gone Girl', async () => {
    await search('9780307588371');
    await expect(page.getByRole('link', { name: /Gone Girl/i }).first()).toBeVisible();
  });
});
