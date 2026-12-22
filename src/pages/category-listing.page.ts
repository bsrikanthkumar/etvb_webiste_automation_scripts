import { expect, type Locator, type Page } from '@playwright/test';
import type { Category } from '../data/categories';

export type ArticleLink = {
  title: string;
  href: string;
};

export class CategoryListingPage {
  constructor(private readonly page: Page) {}

  headingFor(category: Category): Locator {
    return this.page.getByRole('heading', { level: 1, name: category.headingText, exact: true });
  }

  get breadcrumbHomeLink(): Locator {
    return this.page.locator('a[class*="listingcomponent__breadcrumb-link"]');
  }

  get breadcrumbCategory(): Locator {
    return this.page.locator('[class*="listingcomponent__breadcrumb-category"]');
  }

  get articleTitleLinks(): Locator {
    return this.page.locator('a[class*="category-card__title"]');
  }

  get categoryMenuLinks(): Locator {
    return this.page.locator('nav a[href*="/!"]');
  }

  get viewMoreButton(): Locator {
    return this.page.getByRole('button', { name: 'View More', exact: true });
  }

  get districtInput(): Locator {
    return this.page.locator('input[placeholder="Search district..."]');
  }

  get districtOptions(): Locator {
    return this.districtInput
      .locator('xpath=..')
      .locator('[class*="header-dropdown__list"] > div');
  }

  async openHomepage(): Promise<void> {
    const response = await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response?.ok(), 'homepage should return a successful HTTP response').toBeTruthy();
  }

  async selectCategory(category: Category): Promise<void> {
    const categoryLink = this.page
      .locator('nav')
      .getByRole('link', { name: category.menuLabel, exact: true });

    await expect(categoryLink).toBeVisible();
    await Promise.all([
      this.page.waitForURL(new RegExp(`/en/!${category.routeSlug}$`), {
        waitUntil: 'domcontentloaded',
      }),
      categoryLink.click({ noWaitAfter: true }),
    ]);
  }

  async openCategory(category: Category): Promise<void> {
    const response = await this.page.goto(`/en/!${category.routeSlug}`, {
      waitUntil: 'domcontentloaded',
    });
    expect(response?.ok(), `${category.menuLabel} listing should respond successfully`).toBeTruthy();
  }

  async getArticleLinks(): Promise<ArticleLink[]> {
    return this.articleTitleLinks.evaluateAll((links) =>
      links.map((link) => ({
        title: link.textContent?.trim() ?? '',
        href: link.getAttribute('href') ?? '',
      })),
    );
  }
}
