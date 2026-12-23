import { expect, Locator, Page } from '@playwright/test';

export class BasePage {
  protected readonly logo: Locator;
  protected readonly consentButton: Locator;
  protected readonly searchInput: Locator;
  protected readonly searchButton: Locator;

  constructor(protected readonly page: Page) {
    this.logo = page.locator('.logo-icon');
    this.consentButton = page.getByRole('button', { name: /Nõustun/i });
    this.searchInput = page.getByRole('textbox', { name: /Pealkiri|ISBN/i })
      .or(page.getByPlaceholder(/Pealkiri|ISBN/i)).first();
    this.searchButton = page.getByRole('button', { name: /Search|Otsi/i }).first();
  }

  async assertStoreAccessible(): Promise<void> {
    await expect(this.page.getByText(/Access restricted|Ligipääs on piiratud/i).first())
      .toHaveCount(0);
    await expect(this.page).toHaveTitle(/kriso/i);
  }

  async acceptCookies(): Promise<void> {
    if (await this.consentButton.isVisible().catch(() => false)) {
      await this.consentButton.click();
    }
  }

  async verifyLogo(): Promise<void> {
    await this.assertStoreAccessible();
    await expect(this.logo).toBeVisible();
  }

  async searchByKeyword(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
  }
}
