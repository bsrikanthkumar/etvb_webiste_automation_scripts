import type { Page, Response } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  get logo(): ReturnType<Page['getByRole']> {
    return this.page.getByRole('img', { name: 'ETV Bharat', exact: true }).first();
  }

  get trendingTopics(): ReturnType<Page['locator']> {
    return this.page.locator('a[class*="top-header__link-tag"]');
  }

  get categoryMenuLinks(): ReturnType<Page['locator']> {
    return this.page.locator('nav a[href*="/!"]');
  }

  get categorySections(): ReturnType<Page['locator']> {
    return this.page.locator('[class*="section-card__data-wrapper"]');
  }

  get searchField(): ReturnType<Page['getByPlaceholder']> {
    return this.page.getByPlaceholder('Search Headlines, News...');
  }

  get otherTopStoriesHeading(): ReturnType<Page['getByRole']> {
    return this.page.getByRole('heading', { name: 'Other Top Stories', exact: true });
  }

  open(path = '/'): Promise<Response | null> {
    return this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
