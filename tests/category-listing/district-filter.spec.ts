import { test, expect } from '../../src/fixtures/base.fixture';
import { CategoryListingPage } from '../../src/pages/category-listing.page';

const stateListings: {
  language: string;
  state: string;
  path: string;
  hasDistrictFilter?: boolean;
}[] = [
  { language: 'Telugu', state: 'Andhra Pradesh', path: '/te/andhra-pradesh/!state' },
  { language: 'Telugu', state: 'Telangana', path: '/te/telangana/!state' },
  { language: 'Hindi', state: 'Uttar Pradesh', path: '/hi/uttar-pradesh/!state' },
  { language: 'Hindi', state: 'Uttarakhand', path: '/hi/uttarakhand/!state' },
  { language: 'Hindi', state: 'Bihar', path: '/hi/bihar/!state' },
  { language: 'Hindi', state: 'Chhattisgarh', path: '/hi/chhattisgarh/!state' },
  { language: 'Hindi', state: 'Delhi', path: '/hi/delhi/!state' },
  { language: 'Hindi', state: 'Jharkhand', path: '/hi/jharkhand/!state' },
  { language: 'Hindi', state: 'Madhya Pradesh', path: '/hi/madhya-pradesh/!state' },
  { language: 'Hindi', state: 'Rajasthan', path: '/hi/rajasthan/!state' },
  { language: 'Hindi', state: 'Haryana', path: '/hi/haryana/!state' },
  { language: 'Hindi', state: 'Himachal Pradesh', path: '/hi/himachal-pradesh/!state' },
  { language: 'Assamese', state: 'Assam', path: '/as/!state' },
  { language: 'Bangla', state: 'West Bengal', path: '/bn/!state' },
  { language: 'Gujarati', state: 'Gujarat', path: '/gu/!state' },
  { language: 'Kannada', state: 'Karnataka', path: '/kn/!state' },
  { language: 'Malayalam', state: 'Kerala', path: '/ml/!state' },
  { language: 'Marathi', state: 'Maharashtra', path: '/mr/!state' },
  { language: 'Odia', state: 'Odisha', path: '/or/!state' },
  {
    language: 'Punjabi',
    state: 'Punjab',
    path: '/pa/!state',
    hasDistrictFilter: false,
  },
  { language: 'Tamil', state: 'Tamil Nadu', path: '/ta/!state' },
];

test.describe('State category district filter', () => {
  for (const stateListing of stateListings) {
    test(`${stateListing.language} ${stateListing.state} listing shows its district filter`, async ({
      page,
    }) => {
      const listing = new CategoryListingPage(page);
      const response = await page.goto(stateListing.path, { waitUntil: 'domcontentloaded' });
      expect(response?.ok(), 'state category should return a successful HTTP response').toBeTruthy();

      if (stateListing.hasDistrictFilter === false) {
        await expect(page.locator('h1').first()).toBeVisible();
        test.skip(true, `${stateListing.language} ${stateListing.state} listing has no district filter.`);
      }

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
});
