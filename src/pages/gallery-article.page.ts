import { expect, type Locator, type Page } from '@playwright/test';

export type SelectedGalleryArticle = {
  href: string;
  title: string;
};

export class GalleryArticlePage {
  constructor(private readonly page: Page) {}

  get main(): Locator {
    return this.page.locator('main[class*="article-page__main"]');
  }

  get title(): Locator {
    return this.main.locator('h1[class*="article-page__title-h1"]');
  }

  get thumbnail(): Locator {
    return this.main.locator('img[class*="article-page__glry-img"]');
  }

  get thumbnailDescription(): Locator {
    return this.main.locator('[class*="article-page__img-desc-div"]');
  }

  get author(): Locator {
    return this.main.locator('[class*="article-page__athr-p"]');
  }

  get publishedDate(): Locator {
    return this.main
      .locator('[class*="article-page__pub-date-p"]')
      .filter({ hasText: /\bIST\b/ })
      .first();
  }

  get readTime(): Locator {
    return this.main.locator('[class*="article-page__read-time"]');
  }

  get tagLinks(): Locator {
    return this.main.locator('a[class*="article-keywords__link-tag"]');
  }

  get galleryImages(): Locator {
    return this.main.locator('img[class*="image-gallery__img-tag"]');
  }

  get galleryCaptions(): Locator {
    return this.main.locator('p[class*="image-gallery__caption"]');
  }

  get galleryCredits(): Locator {
    return this.main.locator('span[class*="image-gallery__caption-break"]');
  }

  get galleryImageTriggers(): Locator {
    return this.main.locator('[class*="image-gallery__searchline-div"]');
  }

  get galleryContent(): Locator {
    return this.main.locator(
      '[class*="article-page__glry-div"], [class*="image-gallery__wrapper"]',
    );
  }

  get viewer(): Locator {
    return this.page.locator('[class*="modal-wrapper"]');
  }

  get viewerImage(): Locator {
    return this.viewer.locator('img[class*="modal__img"]');
  }

  get viewerCaption(): Locator {
    return this.viewer.locator('[class*="modal__caption-p"]');
  }

  get previousPhotoButton(): Locator {
    return this.viewer.locator('button[class*="modal__left-btn"]').nth(0);
  }

  get nextPhotoButton(): Locator {
    return this.viewer.locator('button[class*="modal__left-btn"]').nth(1);
  }

  get closeViewerButton(): Locator {
    return this.viewer.locator('button[class*="modal__btn"]');
  }

  async openFirstLocalizedGalleryArticle(
    languageCode: string,
    homepagePath: string,
  ): Promise<SelectedGalleryArticle> {
    const homepageResponse = await this.page.goto(homepagePath, {
      waitUntil: 'domcontentloaded',
    });
    expect(homepageResponse?.ok(), `${languageCode} homepage should load`).toBeTruthy();

    const categoryHrefs = await this.page
      .locator(`a[href^="/${languageCode}/"][href*="/!"]`)
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    const photosListingHref =
      categoryHrefs.find((href) => href.endsWith('/!photos')) ??
      categoryHrefs
        .find((href) => /\/![^/]+$/.test(href))
        ?.replace(/\/![^/]+$/, '/!photos');

    if (!photosListingHref) {
      throw new Error(`No Photos category route was found for ${languageCode}`);
    }

    const listingResponse = await this.page.goto(photosListingHref, {
      waitUntil: 'domcontentloaded',
    });
    expect(listingResponse?.ok(), `${languageCode} Photos listing should load`).toBeTruthy();
    await expect(this.page.locator('html')).toHaveAttribute('lang', languageCode);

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
    expect(
      articles.length,
      `${languageCode} Photos listing should contain articles`,
    ).toBeGreaterThan(0);

    for (const article of articles) {
      const articleResponse = await this.page.goto(article.href, {
        waitUntil: 'domcontentloaded',
      });
      expect(
        articleResponse?.ok(),
        `${languageCode} gallery article should load: ${article.href}`,
      ).toBeTruthy();
      await expect(this.page.locator('html')).toHaveAttribute('lang', languageCode);
      await expect(this.title).toHaveText(article.title);

      const photoCount = await this.galleryImages.count();
      const captions = (await this.galleryCaptions.allTextContents()).map((value) =>
        value.trim(),
      );
      const credits = (await this.galleryCredits.allTextContents()).map((value) =>
        value.trim(),
      );
      if (
        photoCount > 0 &&
        captions.length === photoCount &&
        captions.every(Boolean) &&
        credits.length === photoCount &&
        credits.every(Boolean)
      ) {
        return article;
      }

    }

    throw new Error(
      `No ${languageCode} gallery article with a caption and credit for every photo was found`,
    );
  }
}
