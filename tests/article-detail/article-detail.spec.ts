import { test, expect } from '../../src/fixtures/base.fixture';
import { localizedArticleEditions } from '../../src/data/localized-editions';
import { ArticleDetailPage } from '../../src/pages/article-detail.page';

test.describe('Article detail page', () => {
  test('an article opens with its matching headline and article content', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    const selectedArticle = await article.openFirstEnglishSportsArticle();

    await expect(page).toHaveURL(new RegExp(`${selectedArticle.href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(article.title).toHaveText(selectedArticle.title);
    await expect(article.main).toBeVisible();
    await expect(article.summary).toBeVisible();
    await expect(article.main.locator('article p').filter({ hasText: /\S/ }).nth(2)).toBeVisible();
  });

  test('published date and time include the IST timezone', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.publishedDate).toContainText(/Published\s*:\s*.+\bIST/);
  });

  test('hero image and article content load when scrolling through the article', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.heroImage).toBeVisible();
    await article.heroImage.scrollIntoViewIfNeeded();
    await expect
      .poll(() => article.heroImage.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);

    await article.relatedHeading.scrollIntoViewIfNeeded();
    await expect(article.relatedHeading).toBeVisible();
  });

  test('hero image caption or photo credit is displayed', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.imageCredit).toBeVisible();
    await expect(article.imageCredit).toHaveText(/\S/);
  });

  test('the article displays its reading-time label', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.readTime).toHaveText(/\d+\s+Min Read/i);
  });

  for (const language of localizedArticleEditions) {
    const edition = language.homepage.split('/').filter(Boolean).pop() ?? language.code;
    const editionName = language.code === 'en' ? 'English' : `${language.name} - ${edition}`;

    test(`${editionName} article page displays content in the selected language`, async ({
      page,
    }) => {
      const article = new ArticleDetailPage(page);
      await article.openFirstLocalizedArticle(language.code, language.homepage);

      await expect(page.locator('html')).toHaveAttribute('lang', language.code);
      await expect(article.title).toHaveText(/\S/);
      await expect(article.main.locator('article p').filter({ hasText: /\S/ }).nth(2)).toBeVisible();

      if (language.rightToLeft) {
        await expect
          .poll(() => article.main.evaluate((main) => getComputedStyle(main).direction))
          .toBe('rtl');
      }
    });
  }

  test('article category breadcrumb opens its linked category listing', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.categoryBreadcrumb).toHaveText(/\S/);
    const categoryPath = await article.categoryBreadcrumb.getAttribute('href');
    if (!categoryPath) {
      throw new Error('Article category breadcrumb should have a listing destination');
    }
    expect(categoryPath).toMatch(/^\/en\/!/);

    await article.categoryBreadcrumb.click();

    await expect(
      page,
    ).toHaveURL(new RegExp(`${categoryPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  });

  test('ETV Bharat breadcrumb returns to the homepage', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.homeBreadcrumb).toHaveText('ETV Bharat');
    await article.homeBreadcrumb.click();

    await expect(page).toHaveURL(/https:\/\/www\.etvbharat\.com\/?$/);
    await expect(page).toHaveTitle(/ETV Bharat/i);
  });

  test('author name and profile image are displayed and link to the author page', async ({
    page,
  }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.authorName).toHaveText(/\S/);
    await expect(article.authorImage).toBeVisible();
    await expect
      .poll(() => article.authorImage.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);

    const authorPath = await article.authorProfileLink.getAttribute('href');
    expect(authorPath).toMatch(/^\/author\//);
    if (!authorPath) {
      throw new Error('Article author should have a profile destination');
    }

    await article.authorProfileLink.click();
    await expect(page).toHaveURL(new RegExp(`${authorPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(page.locator('a[href*="/en/"]').filter({ hasText: /\S/ }).first()).toBeVisible();
  });

  test('article tags open their corresponding tag listing', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.tagLinks.first()).toBeVisible();
    const tagPath = await article.tagLinks.first().getAttribute('href');
    expect(tagPath).toMatch(/^\/en\/_/);
    if (!tagPath) {
      throw new Error('Article tag should have a listing destination');
    }

    await article.tagLinks.first().click();
    await expect(page).toHaveURL(new RegExp(`${tagPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(page.locator('h1').first()).toHaveText(/\S/);
    await expect(page.locator('a[class*="category-card__title"]').first()).toBeVisible();
  });

  test('related articles show four unique stories with headlines, images, and dates', async ({
    page,
  }) => {
    const article = new ArticleDetailPage(page);
    const currentArticle = await article.openFirstEnglishSportsArticle();

    await expect(article.relatedHeading).toBeVisible();
    await expect(article.relatedItems).toHaveCount(4);

    const relatedStories = await article.relatedItems.evaluateAll((items) =>
      items.map((item) => ({
        title: item.querySelector('[class*="related-articles__title"]')?.textContent?.trim() ?? '',
        href: item.querySelector('a[href]')?.getAttribute('href') ?? '',
        hasImage: Boolean(item.querySelector('img')),
        hasDate: /\bIST\b/.test(item.textContent ?? ''),
      })),
    );

    expect(relatedStories.every((story) => story.title && story.href && story.hasImage && story.hasDate)).toBe(
      true,
    );
    expect(new Set(relatedStories.map((story) => story.href)).size).toBe(relatedStories.length);
    expect(relatedStories.some((story) => story.href === currentArticle.href)).toBe(false);
  });

  test('clicking a related article and using Back returns to the original article', async ({
    page,
  }) => {
    const article = new ArticleDetailPage(page);
    const currentArticle = await article.openFirstEnglishSportsArticle();
    const relatedTitle = article.relatedItems.first().locator('[class*="related-articles__title"] a');
    const relatedHref = await relatedTitle.getAttribute('href');

    if (!relatedHref) {
      throw new Error('Related article should have a destination URL');
    }

    await relatedTitle.click();
    await expect(page).toHaveURL(new RegExp(`${relatedHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(new RegExp(`${currentArticle.href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  });

  test('social sharing controls are available on the article page', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.shareStoryButton).toBeVisible();
    await article.shareStoryButton.click();
    await expect(article.shareButtons).toHaveCount(3);
    await expect(page.getByRole('button', { name: 'Share on Facebook' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Share on X' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Share on WhatsApp' })).toBeVisible();
  });

  test('invalid article URL shows a not-found response and homepage option', async ({ page }) => {
    const article = new ArticleDetailPage(page);
    const response = await article.openInvalidArticle();

    expect([404, 410]).toContain(response?.status());
    await expect(page.getByText(/unable to find what you are looking for/i)).toBeVisible();
    const homeButton = page.getByRole('button', { name: /go back to home page/i });
    await expect(homeButton).toBeVisible();
    await homeButton.click();
    await expect(page).toHaveURL(/https:\/\/www\.etvbharat\.com\/?$/);
  });

  test('article detail layout fits a mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const article = new ArticleDetailPage(page);
    await article.openFirstEnglishSportsArticle();

    await expect(article.title).toBeVisible();
    await expect(article.heroImage).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewportWidth: document.documentElement.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
    }));
    expect(dimensions.pageWidth).toBeLessThanOrEqual(dimensions.viewportWidth + 1);
  });
});
