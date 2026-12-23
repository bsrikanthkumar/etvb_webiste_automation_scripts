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
    return this.main.locator('[class*="article-page__pub-date-p"]');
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

    const firstArticle = this.page.locator('a[class*="category-card__title"]').first();
    await expect(firstArticle, `${languageCode} Photos listing should contain an article`).toBeVisible();
    const title = (await firstArticle.innerText()).trim();
    const href = await firstArticle.getAttribute('href');
    if (!href || !title) {
      throw new Error(`The first ${languageCode} gallery article must have a title and URL`);
    }

    const articleResponse = await this.page.goto(href, { waitUntil: 'domcontentloaded' });
    expect(articleResponse?.ok(), `${languageCode} gallery article should load`).toBeTruthy();
    await expect(this.page.locator('html')).toHaveAttribute('lang', languageCode);
    await expect(this.title).toHaveText(title);

    return { href, title };
  }
}
