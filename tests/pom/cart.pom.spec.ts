import { test, expect, Page, BrowserContext } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { CartPage } from '../../pages/CartPage';

test.describe.configure({ mode: 'serial' });

test.describe('Task 2: shopping cart quantities and totals (POM)', () => {
  let context: BrowserContext;
  let page: Page;
  let home: HomePage;
  let cart: CartPage;
  let subtotalOfTwo = 0;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({ locale: 'et-EE' });
    page = await context.newPage();
    home = new HomePage(page);
    await home.openUrl();
    await home.acceptCookies();
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('homepage identifies the store', async () => {
    await home.verifyLogo();
  });

  test('Harry Potter search returns multiple books', async () => {
    await home.searchByKeyword('harry potter');
    await home.verifyResultsCountMoreThan(1);
  });

  test('add one book and check count', async () => {
    await home.addToCartByIndex(0);
    await home.verifyAddToCartMessage();
    await home.verifyCartCount(1);
    await home.goBackFromCart();
  });

  test('add a different book and check count', async () => {
    await home.addToCartByIndex(5);
    await home.verifyAddToCartMessage();
    await home.verifyCartCount(2);
  });

  test('cart shows two different books and correct total', async () => {
    cart = await home.openShoppingCart();
    await cart.verifyCartCount(2);
    await cart.verifyDistinctHarryPotterItems();
    subtotalOfTwo = await cart.verifyCartSumIsCorrect();
    expect(subtotalOfTwo).toBeGreaterThan(0);
  });

  test('remove first item, update count and recalculate sum', async () => {
    await cart.removeFirstItem();
    await cart.verifyRemovedAndTotalDecreased(subtotalOfTwo);
  });
});
