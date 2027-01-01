import { expect, type Locator, type Page, type Response } from '@playwright/test';

export type SelectedArticle = {
  href: string;
  title: string;
};

export class ArticleDetailPage {
  constructor(private readonly page: Page) {}

  get main(): Locator {
    return this.page.locator('main[class*="article-page__main"]');
  }

  get title(): Locator {
    return this.page.locator('h1[class*="article-page__title-h1"]');
  }

  get summary(): Locator {
    return this.page.locator('[class*="article-page__desc"]');
  }

  get publishedDate(): Locator {
    return this.page
      .locator('[class*="article-page__pub-date-p"]')
      .filter({ hasText: /^\s*Published\s*:/i });
  }

  get heroImage(): Locator {
    return this.page.locator('img[class*="article-page__img-cmpnt"]');
  }

  get imageCredit(): Locator {
    return this.page.locator('[class*="article-page__img-src-crdt"]');
  }

  get authorName(): Locator {
    return this.page.locator('[class*="article-page__athr-p"] a').first();
  }

  get authorImage(): Locator {
    return this.page.locator('[class*="article-page__athr-wrapper"] img').first();
  }

  get readTime(): Locator {
    return this.page.locator('[class*="article-page__read-time"]');
  }

  get categoryBreadcrumb(): Locator {
    return this.page.locator('p[class*="article-page__brdcrumb-p"] a').nth(1);
  }

  get homeBreadcrumb(): Locator {
    return this.page.locator('a[class*="article-page__lnk-etv"]').first();
  }

  get authorProfileLink(): Locator {
    return this.page.locator('[class*="article-page__athr-p"] a').first();
  }

  get tagLinks(): Locator {
    return this.page.locator('a[class*="article-keywords__link-tag"]');
  }

  get relatedHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Related Articles', exact: true });
  }

  get relatedItems(): Locator {
    return this.page.locator('[class*="related-articles__item"]');
  }

  get shareButtons(): Locator {
    return this.page.locator('button[aria-label^="Share on"]');
  }

  get shareStoryButton(): Locator {
    return this.page.getByRole('button', { name: 'Share story', exact: true });
  }

  async openFirstEnglishSportsArticle(): Promise<SelectedArticle> {
    return this.openFirstArticleFromListing('/en/!sports', 'English sports');
  }

  private async openFirstArticleFromListing(
    listingHref: string,
    description: string,
    articleSelector = 'a[class*="category-card__title"]',
  ): Promise<SelectedArticle> {
    const listingResponse = await this.page.goto(listingHref, {
      waitUntil: 'domcontentloaded',
    });
    expect(listingResponse?.ok(), `${description} listing should load`).toBeTruthy();

    const firstArticle = this.page.locator(articleSelector).first();
    await expect(firstArticle, `${description} listing should contain an article`).toBeVisible();

    const title = (await firstArticle.innerText()).trim();
    const href = await firstArticle.getAttribute('href');
    if (!href || !title) {
      throw new Error(`The first ${description} article must have a title and destination URL`);
    }

    const articleResponse = await this.page.goto(href, { waitUntil: 'domcontentloaded' });
    expect(articleResponse?.ok(), `selected ${description} article should load`).toBeTruthy();

    return { href, title };
  }

  async openFirstLocalizedArticle(
    languageCode: string,
    homepagePath: string,
  ): Promise<SelectedArticle> {
    const homepageResponse = await this.page.goto(homepagePath, {
      waitUntil: 'domcontentloaded',
    });
    expect(homepageResponse?.ok(), `${languageCode} homepage should load`).toBeTruthy();

    const categoryLinks = this.page.locator(`a[href^="/${languageCode}/"][href*="/!"]`);
    const categoryLink = categoryLinks.first();
    await expect(categoryLink, `${languageCode} category link should be available`).toBeVisible();
    const categoryHref = await categoryLink.getAttribute('href');
    if (!categoryHref) {
      throw new Error(`No category destination was found on the ${languageCode} homepage`);
    }

    return this.openFirstArticleFromListing(
      categoryHref,
      languageCode,
      'a[class*="category-card__title"]:not([href*="/videos/"])',
    );
  }

  async openInvalidArticle(): Promise<Response | null> {
    return this.page.goto('/en/sports/article-not-found-for-playwright-test', {
      waitUntil: 'domcontentloaded',
    });
  }
}
