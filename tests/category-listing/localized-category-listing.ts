import { expect, test } from '../../src/fixtures/base.fixture';
import { CategoryListingPage } from '../../src/pages/category-listing.page';

type LanguageSetup = {
  languageName: string;
  languageCode: string;
  homePath: string;
  rightToLeft?: boolean;
};

type CategoryMenuLink = {
  label: string;
  href: string;
};

async function getVisibleCategoryLinks(
  listing: CategoryListingPage,
): Promise<CategoryMenuLink[]> {
  const links = listing.categoryMenuLinks;
  const categories: CategoryMenuLink[] = [];
  const seenHrefs = new Set<string>();

  for (let index = 0; index < (await links.count()); index += 1) {
    const link = links.nth(index);
    if (!(await link.isVisible())) {
      continue;
    }

    const href = await link.getAttribute('href');
    const label = (await link.innerText()).trim();
    if (!href || !label || seenHrefs.has(href)) {
      continue;
    }

    seenHrefs.add(href);
    categories.push({ label, href });
  }

  return categories;
}

export function defineLocalizedCategoryListingTests(language: LanguageSetup): void {
  test.describe(`${language.languageName} category listings`, () => {
    test('visible category menu links lead to listings in the selected language', async ({
      page,
      request,
    }) => {
      test.setTimeout(120_000);
      const listing = new CategoryListingPage(page);
      const response = await page.goto(language.homePath, { waitUntil: 'domcontentloaded' });
      expect(response?.ok(), `${language.languageName} homepage should load`).toBeTruthy();
      await expect(page.locator('html')).toHaveAttribute('lang', language.languageCode);

      const categories = await getVisibleCategoryLinks(listing);
      expect(categories.length, 'homepage should expose category menu links').toBeGreaterThan(0);

      const firstCategory = categories[0];
      if (!firstCategory) {
        throw new Error(`${language.languageName} homepage has no visible category links`);
      }

      const firstCategoryLink = page
        .locator(`nav a[href="${firstCategory.href}"]`)
        .first();
      await expect(firstCategoryLink).toBeVisible();
      await Promise.all([
        page.waitForURL((url) => url.pathname === firstCategory.href, {
          waitUntil: 'domcontentloaded',
        }),
        firstCategoryLink.click({ noWaitAfter: true }),
      ]);

      await expect(page.locator('html')).toHaveAttribute('lang', language.languageCode);
      await expect(listing.breadcrumbHomeLink).toBeVisible();
      await expect(listing.breadcrumbCategory).toBeVisible();
      await expect(listing.breadcrumbCategory).toHaveText(/\S/);
      await expect(listing.articleTitleLinks.first()).toBeVisible();
      await expect(page.locator('[class*="listingcomponent__viewmore-btn"]')).toBeVisible();

      if (language.rightToLeft) {
        await expect
          .poll(() => page.locator('body').evaluate((body) => getComputedStyle(body).direction))
          .toBe('rtl');
      }

      for (const category of categories) {
        await test.step(`${category.label} listing`, async () => {
          const categoryUrl = new URL(category.href, page.url()).toString();
          const categoryResponse = await request.get(categoryUrl);
          expect(categoryResponse.ok(), `${category.label} route should respond successfully`).toBe(
            true,
          );
          expect(new URL(categoryResponse.url()).pathname).toBe(category.href);

          const listingMarkup = await categoryResponse.text();
          const renderedListing = await page.evaluate((markup) => {
            const parsedDocument = new DOMParser().parseFromString(markup, 'text/html');
            return {
              languageCode: parsedDocument.documentElement.lang,
              breadcrumb: parsedDocument
                .querySelector('[class*="listingcomponent__breadcrumb-category"]')
                ?.textContent?.trim(),
              articles: [
                ...parsedDocument.querySelectorAll('a[class*="category-card__title"]'),
              ].map((article) => ({
                title: article.textContent?.trim() ?? '',
                href: article.getAttribute('href') ?? '',
              })),
              hasViewMore: Boolean(
                parsedDocument.querySelector('[class*="listingcomponent__viewmore-btn"]'),
              ),
            };
          }, listingMarkup);

          expect(renderedListing.languageCode).toBe(language.languageCode);
          expect(renderedListing.breadcrumb).toBeTruthy();
          expect(
            renderedListing.articles.length,
            `${category.label} should show article cards`,
          ).toBeGreaterThan(0);
          expect(
            renderedListing.articles.every(
              (article) =>
                article.title.length > 0 && article.href.startsWith(`/${language.languageCode}/`),
            ),
            `${category.label} cards should link to ${language.languageName} articles`,
          ).toBe(true);
          expect(renderedListing.hasViewMore).toBe(true);
        });
      }
    });
  });
}
