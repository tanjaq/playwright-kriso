import { test, expect, BrowserContext, Page } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Task 1: navigate and filter music products (flat)', () => {
  let context: BrowserContext;
  let page: Page;
  let guitarCount = 0;
  let englishCount = 0;
  let cdCount = 0;

  async function countResults(): Promise<number> {
    // Prefer a user-facing total; fall back to visible product action links.
    const total = page.getByText(/(?:Leitud|Tulemusi|Found|Kokku)\D{0,30}\d+/i).first();
    if (await total.count()) {
      const match = (await total.innerText()).match(/\d[\d\s]*/);
      if (match) return Number(match[0].replace(/\s/g, ''));
    }
    return page.getByRole('link', { name: 'Lisa ostukorvi' }).count();
  }

  async function chooseFilter(name: RegExp): Promise<void> {
    const checkbox = page.getByRole('checkbox', { name }).first();
    if (await checkbox.count()) {
      await checkbox.check();
      return;
    }
    const link = page.getByRole('link', { name }).last();
    await expect(link).toBeVisible();
    await link.click();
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

  test('homepage is Kriso', async () => {
    await expect(page).toHaveTitle(/kriso/i);
  });

  test('music catalogue is accessible', async () => {
    await page.getByRole('link', { name: 'Muusikaraamatud ja noodid' }).first().click();
    await expect(page.getByText('Muusikaraamatud ja noodid').first()).toBeVisible();
  });

  test('Kitarr category has multiple products and appropriate navigation', async () => {
    await page.getByRole('link', { name: /^Kitarr(?:\s*\(\d+\))?$/i }).first().click();
    await expect(page).toHaveURL(/kriso\.ee/);
    guitarCount = await countResults();
    expect(guitarCount).toBeGreaterThan(1);
  });

  test('English language filter reduces result count', async () => {
    await chooseFilter(/Inglise(?:\s+keel)?|English/i);
    englishCount = await countResults();
    expect(englishCount).toBeLessThan(guitarCount);
  });

  test('CD format filter reduces result count further', async () => {
    await chooseFilter(/^CD(?:\s*\(\d+\))?$/i);
    cdCount = await countResults();
    expect(cdCount).toBeLessThan(englishCount);
  });

  test('removing active filters increases result count', async () => {
    const clear = /Eemalda filtrid|Tühista filtrid|Puhasta filtrid|Clear filters|Reset filters/i;
    const button = page.getByRole('button', { name: clear }).first();
    if (await button.count()) {
      await button.click();
    } else {
      await page.getByRole('link', { name: clear }).first().click();
    }
    expect(await countResults()).toBeGreaterThan(cdCount);
  });
});
