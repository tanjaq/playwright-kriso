import { test, expect, Page, BrowserContext } from '@playwright/test';
import { ProductPage } from '../../pages/ProductPage';

test.describe.configure({ mode: 'serial' });

test.describe('Task 2: music category and cumulative filters (POM)', () => {
  let context: BrowserContext;
  let page: Page;
  let product: ProductPage;
  let unfiltered = 0;
  let english = 0;
  let cd = 0;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({ locale: 'et-EE' });
    page = await context.newPage();
    product = new ProductPage(page);
    await product.openMusic();
    await product.acceptCookies();
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('music category is accessible', async () => {
    await product.verifyLogo();
  });

  test('Kitarr has multiple products and correct navigation', async () => {
    await product.chooseGuitar();
    await expect(page).toHaveURL(/kriso\.ee/);
    unfiltered = await product.getResultCount();
    expect(unfiltered).toBeGreaterThan(1);
  });

  test('English language filter reduces result count', async () => {
    await product.selectEnglish();
    english = await product.expectFewerResultsThan(unfiltered);
  });

  test('CD format reduces result count further', async () => {
    await product.selectCD();
    cd = await product.expectFewerResultsThan(english);
  });

  test('clearing filters increases result count', async () => {
    await product.clearFilters();
    await product.expectMoreResultsThan(cd);
  });
});
