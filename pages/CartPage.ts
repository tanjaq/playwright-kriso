import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

function money(text: string): number {
  const match = text.match(/(\d+(?:[ ,.]\d{3})*(?:[.,]\d{1,2})?)/);
  if (!match) {
    throw new Error('No price found in cart: ' + text);
  }
  const compact = match[1].replace(/\s/g, '');
  const comma = compact.lastIndexOf(',');
  const dot = compact.lastIndexOf('.');
  const separator = Math.max(comma, dot);
  const fraction = separator >= 0 ? compact.slice(separator + 1) : '';
  const normalized = fraction.length === 2 || fraction.length === 1
    ? compact.slice(0, separator).replace(/[.,]/g, '') + '.' + fraction
    : compact.replace(/[.,]/g, '');
  return Number(normalized);
}

export class CartPage extends BasePage {
  private readonly quantity: Locator;
  private readonly subtotals: Locator;
  private readonly total: Locator;
  private readonly removeButtons: Locator;
  private readonly rows: Locator;

  constructor(page: Page) {
    super(page);
    this.quantity = page.locator('.order-qty > .o-value');
    this.subtotals = page.locator('.tbl-row > .subtotal');
    this.total = page.locator('.order-total > .o-value');
    this.removeButtons = page.locator('.icon-remove');
    this.rows = page.locator('.tbl-row');
  }

  async verifyCartCount(count: number): Promise<void> {
    await expect(this.quantity).toContainText(String(count));
    await expect(this.subtotals).toHaveCount(count);
  }

  async verifyDistinctHarryPotterItems(): Promise<void> {
    await this.verifyCartCount(2);
    const titles = await this.page.getByRole('link', { name: /Harry Potter/i }).allTextContents();
    expect(new Set(titles.map(text => text.trim()).filter(Boolean)).size).toBeGreaterThan(1);
  }

  async verifyCartSumIsCorrect(): Promise<number> {
    const itemPrices = await this.subtotals.allTextContents();
    expect(itemPrices.length).toBeGreaterThan(0);
    const sum = itemPrices.reduce((acc, item) => acc + money(item), 0);
    const displayed = money(await this.total.innerText());
    expect(displayed).toBeCloseTo(sum, 2);
    return sum;
  }

  async removeFirstItem(): Promise<string> {
    const text = await this.rows.first().innerText();
    await this.removeButtons.first().click();
    return text;
  }

  async verifyRemovedAndTotalDecreased(previousTotal: number): Promise<void> {
    await this.verifyCartCount(1);
    const currentTotal = await this.verifyCartSumIsCorrect();
    expect(currentTotal).toBeLessThan(previousTotal);
  }
}
