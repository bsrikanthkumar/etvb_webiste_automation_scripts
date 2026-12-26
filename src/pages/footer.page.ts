import type { FrameLocator, Locator, Page, Response } from '@playwright/test';

export class FooterPage {
  constructor(private readonly page: Page) {}

  get quickLinksHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Quick Links / Policies', exact: true });
  }

  get quickLinksSection(): Locator {
    return this.quickLinksHeading.locator('xpath=../..');
  }

  get quickLinks(): Locator {
    return this.quickLinksSection.locator('a[href]');
  }

  get homeLogo(): Locator {
    return this.page.getByRole('link', { name: 'ETV Bharat', exact: true }).first();
  }

  get mapsFrame(): FrameLocator {
    return this.page.frameLocator('iframe[src*="maps/embed"]');
  }

  open(path = '/'): Promise<Response | null> {
    return this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async openFooter(): Promise<void> {
    await this.open('/');
    await this.quickLinksHeading.scrollIntoViewIfNeeded();
  }

  async openQuickLink(name: string): Promise<void> {
    await this.openFooter();
    await this.quickLinksSection.getByRole('link', { name, exact: true }).click();
  }
}
