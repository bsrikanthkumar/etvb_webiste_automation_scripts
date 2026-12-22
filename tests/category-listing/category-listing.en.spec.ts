import { test, expect } from '../../src/fixtures/base.fixture';
import { englishCategories, englishCategoryList } from '../../src/data/categories';
import { CategoryListingPage } from '../../src/pages/category-listing.page';

test.describe('Category listing', () => {
  for (const category of englishCategoryList) {
    test(`${category.menuLabel} opens its category listing`, async ({ page }) => {
      const listing = new CategoryListingPage(page);

      await listing.openHomepage();
      await listing.selectCategory(category);

      await expect(listing.headingFor(category)).toBeVisible();
      await expect(listing.breadcrumbHomeLink).toHaveText('ETV Bharat');
      await expect(listing.breadcrumbCategory).toHaveText(category.breadcrumbLabel);

      const articles = await listing.getArticleLinks();
      expect(articles.length).toBeGreaterThan(0);
      expect(articles.every((article) => article.title.length > 0 && article.href.startsWith('/en/'))).toBe(
        true,
      );
      await expect(listing.viewMoreButton).toBeVisible();
    });
  }

  test('View More adds unique articles and keeps the existing list and scroll position', async ({
    page,
  }) => {
    const listing = new CategoryListingPage(page);
    await listing.openCategory(englishCategories.sports);

    const before = await listing.getArticleLinks();
    expect(before.length).toBeGreaterThan(0);

    await listing.viewMoreButton.scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await listing.viewMoreButton.click();

    await expect
      .poll(async () => (await listing.getArticleLinks()).length)
      .toBeGreaterThan(before.length);

    const after = await listing.getArticleLinks();
    expect(after.slice(0, before.length)).toEqual(before);
    expect(new Set(after.map((article) => article.href)).size).toBe(after.length);

    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(scrollAfter).toBeGreaterThan(0);
    expect(Math.abs(scrollAfter - scrollBefore)).toBeLessThan(page.viewportSize()?.height ?? 768);
  });

  test('breadcrumb link returns to the selected-language homepage', async ({ page }) => {
    const listing = new CategoryListingPage(page);
    await listing.openCategory(englishCategories.sports);

    await listing.breadcrumbHomeLink.click();

    await expect(page).toHaveURL(/https:\/\/www\.etvbharat\.com\/?$/);
    await expect(page).toHaveTitle(/ETV Bharat/i);
  });

  test('users can switch to another category from a category listing', async ({ page }) => {
    const listing = new CategoryListingPage(page);
    await listing.openCategory(englishCategories.sports);
    await listing.selectCategory(englishCategories.entertainment);

    await expect(listing.headingFor(englishCategories.entertainment)).toBeVisible();
    await expect(listing.breadcrumbCategory).toHaveText('Entertainment');
  });

  test('clicking an article headline opens its article page', async ({ page }) => {
    const listing = new CategoryListingPage(page);
    await listing.openCategory(englishCategories.sports);

    const articleLink = listing.articleTitleLinks.first();
    const articleHref = await articleLink.getAttribute('href');
    expect(articleHref).toMatch(/^\/en\/[^/]+\/.+/);

    if (!articleHref) {
      throw new Error('Article headline should have a destination URL');
    }

    const articleUrl = new URL(articleHref, page.url()).toString();
    await Promise.all([
      page.waitForURL((url) => url.toString() === articleUrl, {
        waitUntil: 'domcontentloaded',
      }),
      articleLink.click({ noWaitAfter: true }),
    ]);

    await expect(page).toHaveURL(articleUrl);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  });
});
