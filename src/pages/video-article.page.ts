import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';

export type SelectedVideoArticle = {
  href: string;
  title: string;
};

export class VideoArticlePage {
  constructor(private readonly page: Page) {}

  get main(): Locator {
    return this.page.locator('main[class*="video-page__main"]');
  }

  get title(): Locator {
    return this.main.locator('h1[class*="video-page__h1"]');
  }

  get videoLabel(): Locator {
    return this.main.locator('h2').first();
  }

  get categoryBreadcrumb(): Locator {
    return this.main.locator('p[class*="video-page__p"] a[href*="/!videos"]');
  }

  get player(): Locator {
    return this.main.locator('iframe[class*="video__iframe"]');
  }

  get playerFrame(): FrameLocator {
    return this.page.frameLocator('iframe[class*="video__iframe"]');
  }

  get video(): Locator {
    return this.playerFrame.locator('video').filter({ visible: true }).first();
  }

  isPlaying(): Promise<boolean> {
    return this.video.evaluate((element) => {
      if (!(element instanceof HTMLVideoElement)) {
        throw new Error('The embedded player should expose a video element');
      }
      return !element.paused;
    });
  }

  isPaused(): Promise<boolean> {
    return this.video.evaluate((element) => {
      if (!(element instanceof HTMLVideoElement)) {
        throw new Error('The embedded player should expose a video element');
      }
      return element.paused;
    });
  }

  currentTime(): Promise<number> {
    return this.video.evaluate((element) => {
      if (!(element instanceof HTMLVideoElement)) {
        throw new Error('The embedded player should expose a video element');
      }
      return element.currentTime;
    });
  }

  isMuted(): Promise<boolean> {
    return this.video.evaluate((element) => {
      if (!(element instanceof HTMLVideoElement)) {
        throw new Error('The embedded player should expose a video element');
      }
      return element.muted;
    });
  }

  get authorName(): Locator {
    return this.main.locator('[class*="video-header__athr-name"]');
  }

  get publishedDate(): Locator {
    return this.main.locator('p[class*="video-header__upd-date"]');
  }

  get readTime(): Locator {
    return this.main.locator('[class*="video-header__read-time"]');
  }

  get tagLinks(): Locator {
    return this.main.locator('a[class*="article-keywords__link-tag"]');
  }

  get articleContent(): Locator {
    return this.main.locator('[class*="video-page__html-woads"]');
  }

  async openFirstVideoArticle(
    languageCode: string,
    homepagePath: string,
    openFromHomepageCategory = false,
  ): Promise<SelectedVideoArticle> {
    const homepageResponse = await this.page.goto(homepagePath, {
      waitUntil: 'domcontentloaded',
    });
    expect(homepageResponse?.ok(), `${languageCode} homepage should load`).toBeTruthy();

    const categoryLink = this.page.locator('a[href*="/!videos"]').first();
    await expect(
      categoryLink,
      `${languageCode} Videos category should be available`,
    ).toBeVisible();
    const listingHref = await categoryLink.getAttribute('href');
    if (!listingHref) {
      throw new Error(`No Videos listing route was found for ${languageCode}`);
    }

    if (openFromHomepageCategory) {
      await categoryLink.click();
    } else {
      const listingResponse = await this.page.goto(listingHref, {
        waitUntil: 'domcontentloaded',
      });
      expect(listingResponse?.ok(), `${languageCode} Videos listing should load`).toBeTruthy();
    }

    await expect(this.page).toHaveURL(new RegExp(`${listingHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(this.page.locator('html')).toHaveAttribute('lang', languageCode);

    const firstArticle = this.page.locator('a[class*="category-card__title"]').first();
    await expect(
      firstArticle,
      `${languageCode} Videos listing should contain an article`,
    ).toBeVisible();
    const title = (await firstArticle.innerText()).trim();
    const href = await firstArticle.getAttribute('href');
    if (!href || !title) {
      throw new Error(`The first ${languageCode} video article must have a title and URL`);
    }

    const articleResponse = await this.page.goto(href, { waitUntil: 'domcontentloaded' });
    expect(articleResponse?.ok(), `${languageCode} video article should load`).toBeTruthy();
    await expect(this.page.locator('html')).toHaveAttribute('lang', languageCode);
    await expect(this.title).toHaveText(title);

    return { href, title };
  }

  async startPlayback(): Promise<void> {
    await expect(this.video).toBeVisible();
    const initialTime = await this.currentTime();
    if (!(await this.isPlaying())) {
      await this.playerFrame.locator('button.button_play').click();
    }
    await expect
      .poll(() => this.playbackStatus(), { timeout: 15_000 })
      .toBe('playing');
    await expect.poll(() => this.currentTime()).toBeGreaterThan(initialTime);
  }

  private async playbackStatus(): Promise<'playing' | 'error' | 'waiting'> {
    if ((await this.playerFrame.getByRole('alertdialog').count()) > 0) {
      return 'error';
    }

    return this.video.evaluate((element) => {
      if (!(element instanceof HTMLVideoElement)) {
        throw new Error('The embedded player should expose a video element');
      }
      return !element.paused && element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
        ? 'playing'
        : 'waiting';
    });
  }
}
