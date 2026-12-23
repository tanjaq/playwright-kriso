import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CartPage } from './CartPage';

export class HomePage extends BasePage {
  private readonly resultsTotal: Locator;
  private readonly addToCartLink: Locator;
  private readonly addToCartMessage: Locator;
  private readonly cartCount: Locator;
  private readonly backButton: Locator;
  private readonly forwardButton: Locator;
  private readonly noResultsMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.resultsTotal = page.locator('.sb-results-total');
    this.addToCartLink = page.getByRole('link', { name: 'Lisa ostukorvi' });
    this.addToCartMessage = page.getByText(/Toode lisati ostukorvi/i);
    this.cartCount = page.locator('.cart-products');
    this.backButton = page.locator('.cartbtn-event.back');
    this.forwardButton = page.locator('.cartbtn-event.forward');
    this.noResultsMessage = page.getByText(
      /Teie poolt sisestatud märksõnale vastavat raamatut ei leitud/i
    );
  }

  async openUrl(): Promise<void> {
    await this.page.goto('https://www.kriso.ee/', { waitUntil: 'domcontentloaded' });
    await this.assertStoreAccessible();
  }

  async verifyNoProductsFoundMessage(): Promise<void> {
    await expect(this.noResultsMessage).toBeVisible();
    await expect(this.addToCartLink).toHaveCount(0);
  }

  async resultCount(): Promise<number> {
    await expect(this.resultsTotal).toBeVisible();
    const text = await this.resultsTotal.innerText();
    const count = Number(text.replace(/[^0-9]/g, ''));
    expect(count).toBeGreaterThanOrEqual(0);
    return count;
  }

  async verifyResultsCountMoreThan(minimum: number): Promise<void> {
    expect(await this.resultCount()).toBeGreaterThan(minimum);
  }

  async verifyTolkienResults(): Promise<void> {
    await this.verifyResultsCountMoreThan(1);
    const matchingTitles = this.page.getByRole('link', { name: /tolkien/i });
    expect(await matchingTitles.count()).toBeGreaterThan(1);
    await expect(matchingTitles.first()).toBeVisible();
  }

  async verifyISBNResult(): Promise<void> {
    await expect(this.page.getByRole('link', { name: /Gone Girl/i }).first()).toBeVisible();
  }

  async addToCartByIndex(index: number): Promise<void> {
    await expect(this.addToCartLink.nth(index)).toBeVisible();
    await this.addToCartLink.nth(index).click();
  }

  async verifyAddToCartMessage(): Promise<void> {
    await expect(this.addToCartMessage).toBeVisible();
  }

  async verifyCartCount(count: number): Promise<void> {
    await expect(this.cartCount).toContainText(String(count));
  }

  async goBackFromCart(): Promise<void> {
    await this.backButton.click();
  }

  async openShoppingCart(): Promise<CartPage> {
    await this.forwardButton.click();
    return new CartPage(this.page);
  }
}
