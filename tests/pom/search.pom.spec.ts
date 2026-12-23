import { test, expect, Page, BrowserContext } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';

test.describe.configure({ mode: 'serial' });

test.describe('Task 2: keyword and ISBN search (POM)', () => {
  let context: BrowserContext;
  let page: Page;
  let home: HomePage;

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

  test('homepage has a visible Kriso logo', async () => {
    await home.verifyLogo();
  });

  test('unknown keyword returns a no-results message', async () => {
    await home.searchByKeyword('xqzwmfkj');
    await home.verifyNoProductsFoundMessage();
  });

  test('tolkien returns several matching products', async () => {
    await home.searchByKeyword('tolkien');
    await home.verifyTolkienResults();
  });

  test('ISBN 9780307588371 finds Gone Girl', async () => {
    await home.searchByKeyword('9780307588371');
    await home.verifyISBNResult();
  });
});
