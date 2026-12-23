import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  private readonly resultsTotal: Locator;

  constructor(page: Page) {
    super(page);
    this.resultsTotal = page.locator('.sb-results-total');
  }

  async openMusic(): Promise<void> {
    await this.page.goto('https://www.kriso.ee/cgi-bin/shop/musicsales.html', {
      waitUntil: 'domcontentloaded'
    });
    await this.assertStoreAccessible();
    await expect(this.page.getByText('Muusikaraamatud ja noodid').first()).toBeVisible();
  }

  async chooseGuitar(): Promise<void> {
    await this.page.getByRole('link', { name: /^Kitarr(?:\s*\(\d+\))?$/i }).first().click();
    await expect(this.page).toHaveURL(/kriso\.ee/);
  }

  async getResultCount(): Promise<number> {
    await expect(this.resultsTotal).toBeVisible();
    const total = Number((await this.resultsTotal.innerText()).replace(/\D/g, ''));
    expect(total).toBeGreaterThanOrEqual(0);
    return total;
  }

  private async selectFilter(pattern: RegExp): Promise<void> {
    const checkbox = this.page.getByRole('checkbox', { name: pattern }).first();
    if (await checkbox.count()) {
      await checkbox.check();
      return;
    }
    const link = this.page.getByRole('link', { name: pattern }).last();
    await expect(link).toBeVisible();
    await link.click();
  }

  async selectEnglish(): Promise<void> {
    await this.selectFilter(/Inglise(?:\s+keel)?|English/i);
  }

  async selectCD(): Promise<void> {
    await this.selectFilter(/^CD(?:\s*\(\d+\))?$/i);
  }

  async clearFilters(): Promise<void> {
    const pattern = /Eemalda filtrid|Tühista filtrid|Puhasta filtrid|Clear filters|Reset filters/i;
    const button = this.page.getByRole('button', { name: pattern }).first();
    if (await button.count()) {
      await button.click();
      return;
    }
    const link = this.page.getByRole('link', { name: pattern }).first();
    await expect(link).toBeVisible();
    await link.click();
  }

  async expectFewerResultsThan(previousCount: number): Promise<number> {
    const next = await this.getResultCount();
    expect(next).toBeLessThan(previousCount);
    return next;
  }

  async expectMoreResultsThan(previousCount: number): Promise<void> {
    expect(await this.getResultCount()).toBeGreaterThan(previousCount);
  }
}
