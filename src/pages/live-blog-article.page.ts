import { expect, type Locator, type Page } from '@playwright/test';

export type SelectedLiveBlogArticle = {
  href: string;
  title: string;
};

export class LiveBlogArticlePage {
  constructor(private readonly page: Page) {}

  get main(): Locator {
    return this.page.locator('main[class*="article-page__main"]');
  }

  get title(): Locator {
    return this.main.locator('h1[class*="article-page__title-h1"]');
  }

  get heroImage(): Locator {
    return this.main.locator('img[class*="article-page__img-cmpnt"]');
  }

  get heroImageCaption(): Locator {
    return this.main.locator('[class*="article-page__img-src-crdt"]');
  }

  get author(): Locator {
    return this.main.locator('[class*="article-page__athr-p"]');
  }

  get publishedDate(): Locator {
    return this.main
      .locator('[class*="article-page__pub-date-p"]')
      .filter({ hasText: /Published\s*:/i })
      .first();
  }

  get updatedDate(): Locator {
    return this.main
      .locator('[class*="article-page__pub-date-p"]')
      .filter({ hasText: /Updated\s*:/i })
      .first();
  }

  get articleBody(): Locator {
    return this.main.locator('.description_liveupdate');
  }

  get liveFeed(): Locator {
    return this.main.locator('p.livefeed');
  }

  get entries(): Locator {
    return this.main.locator('div.live_block');
  }

  get entryTimestamps(): Locator {
    return this.entries.locator('[id="live_block_time"]');
  }

  get tagLinks(): Locator {
    return this.main.locator('a[class*="article-keywords__link-tag"]');
  }

  async openFirstEnglishLiveBlogArticle(): Promise<SelectedLiveBlogArticle> {
    const searchResponse = await this.page.goto('/search/live%20blog', {
      waitUntil: 'domcontentloaded',
    });
    expect(searchResponse?.ok(), 'Live Blog search results should load').toBeTruthy();

    const articleLink = this.page
      .locator('a[class*="category-card__title"][href*="live-blog"]')
      .first();
    await expect(articleLink, 'Search results should include a Live Blog article').toBeVisible();
    const href = await articleLink.getAttribute('href');
    const title = (await articleLink.innerText()).trim();
    if (!href || !title) {
      throw new Error('The selected Live Blog result must have a title and URL');
    }

    const response = await this.page.goto(href, { waitUntil: 'domcontentloaded' });
    expect(response?.ok(), 'The selected Live Blog article should load').toBeTruthy();
    await expect(this.title).toHaveText(title);

    return { href, title };
  }
}
