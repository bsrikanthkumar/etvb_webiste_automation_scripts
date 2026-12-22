import { test, expect } from '../../src/fixtures/base.fixture';
import { CategoryListingPage } from '../../src/pages/category-listing.page';

const stateListings = [
  { language: 'Telugu', state: 'Telangana', path: '/te/telangana/!state' },
  { language: 'Hindi', state: 'Uttar Pradesh', path: '/hi/uttar-pradesh/!state' },
];

test.describe('State category district filter', () => {
  for (const stateListing of stateListings) {
    test(`${stateListing.language} ${stateListing.state} listing shows its district filter`, async ({
      page,
    }) => {
      const listing = new CategoryListingPage(page);
      const response = await page.goto(stateListing.path, { waitUntil: 'domcontentloaded' });
      expect(response?.ok(), 'state category should return a successful HTTP response').toBeTruthy();

      await expect(page.locator('[class*="header-dropdown__title"]')).toBeVisible();
      await expect(listing.districtInput).toHaveValue('ALL');

      await listing.districtInput.click();
      const options = await listing.districtOptions.allInnerTexts();
      expect(options.length).toBeGreaterThan(1);
      expect(options[0].trim()).toBe('ALL');
      expect(options[1].trim()).not.toBe('');

      await listing.districtOptions.nth(1).click();
      await expect(listing.districtInput).toHaveValue(options[1].trim());
      await expect(listing.articleTitleLinks.first()).toBeVisible();
    });
  }

  test('district menu closes when focus moves outside it', async ({ page }) => {
    const listing = new CategoryListingPage(page);
    await page.goto('/te/telangana/!state', { waitUntil: 'domcontentloaded' });

    await listing.districtInput.click();
    expect(await listing.districtOptions.count()).toBeGreaterThan(1);

    await page.locator('[class*="header-dropdown__title"]').click();

    await expect(listing.districtOptions).toHaveCount(0);
  });

  test('changing language and state resets the previously selected district', async ({ page }) => {
    const listing = new CategoryListingPage(page);
    await page.goto('/te/telangana/!state', { waitUntil: 'domcontentloaded' });
    await listing.districtInput.click();

    const selectedTeluguDistrict = (await listing.districtOptions.nth(1).innerText()).trim();
    await listing.districtOptions.nth(1).click();
    await expect(listing.districtInput).toHaveValue(selectedTeluguDistrict);

    await page.goto('/hi/uttar-pradesh/!state', { waitUntil: 'domcontentloaded' });
    await expect(listing.districtInput).toHaveValue('ALL');

    await listing.districtInput.click();
    const hindiDistricts = (await listing.districtOptions.allInnerTexts()).map((value) =>
      value.trim(),
    );
    expect(hindiDistricts).toContain('ALL');
    expect(hindiDistricts).not.toContain(selectedTeluguDistrict);
  });

  test('changing the selected district updates its selected value', async ({ page }) => {
    const listing = new CategoryListingPage(page);
    await page.goto('/te/telangana/!state', { waitUntil: 'domcontentloaded' });
    await listing.districtInput.click();

    const firstDistrict = (await listing.districtOptions.nth(1).innerText()).trim();
    await listing.districtOptions.nth(1).click();
    await expect(listing.districtInput).toHaveValue(firstDistrict);

    await listing.districtInput.click();
    const secondDistrict = (await listing.districtOptions.nth(2).innerText()).trim();
    await listing.districtOptions.nth(2).click();

    await expect(listing.districtInput).toHaveValue(secondDistrict);
    expect(secondDistrict).not.toBe(firstDistrict);
  });
});
