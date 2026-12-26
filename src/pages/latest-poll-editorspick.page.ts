import { expect, type FrameLocator, type Locator, type Page, type Response } from '@playwright/test';

export type SelectedSidebarArticle = {
  href: string;
  title: string;
};

export class LatestPollEditorsPickPage {
  constructor(private readonly page: Page) {}

  get pollIframe(): Locator {
    return this.page.locator('iframe[class*="sidebar_poll"]');
  }

  get pollFrame(): FrameLocator {
    return this.page.frameLocator('iframe[class*="sidebar_poll"]');
  }

  get pollQuestion(): Locator {
    return this.pollFrame.locator('main article p').first();
  }

  get pollAnswers(): Locator {
    return this.pollFrame.locator('label.ays_label_poll');
  }

  get pollRadios(): Locator {
    return this.pollFrame.locator('input[type="radio"]');
  }

  get checkedPollRadios(): Locator {
    return this.pollFrame.locator('input[type="radio"]:checked');
  }

  get voteButton(): Locator {
    return this.pollFrame.locator('input.ays-poll-btn[value="Vote"]');
  }

  get latestHeading(): Locator {
    return this.page.locator('[class*="latest-card__heading"]').first();
  }

  get latestItems(): Locator {
    return this.page.locator('[class*="latest-card__item"]');
  }

  get latestLinks(): Locator {
    return this.latestItems.locator('a[href]');
  }

  get editorPickHeading(): Locator {
    return this.editorPickSection.locator('h3').first();
  }

  get editorPickSection(): Locator {
    return this.page
      .locator(
        '[class*="listingcomponent__featured"], [class*="footer__left-wrapper"]:has(a[href^="/"] p)',
      )
      .first();
  }

  get editorPickLinks(): Locator {
    return this.editorPickSection.locator('a[href^="/"]:has(p)');
  }

  async open(path: string): Promise<Response | null> {
    const response = await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.ok(), `Page should load successfully: ${path}`).toBeTruthy();
    return response;
  }

  async openFirstArticleFromListing(
    listingPath: string,
    hrefIncludes?: string,
  ): Promise<SelectedSidebarArticle> {
    await this.open(listingPath);
    const articles = await this.page
      .locator('a[class*="category-card__title"]')
      .evaluateAll((links) =>
        links
          .map((link) => ({
            href: link.getAttribute('href') ?? '',
            title: link.textContent?.trim() ?? '',
          }))
          .filter((article) => article.href && article.title),
      );
    const selected = articles.find(
      (article) => !hrefIncludes || article.href.includes(hrefIncludes),
    );
    if (!selected) {
      throw new Error(
        `No article${hrefIncludes ? ` with "${hrefIncludes}" in its URL` : ''} was found at ${listingPath}`,
      );
    }

    await this.open(selected.href);
    await expect(this.page.locator('h1').first()).toHaveText(selected.title);
    return selected;
  }
}
