import { test, expect } from '../../src/fixtures/base.fixture';
import { HomePage } from '../../src/pages/home.page';

const languageHomepages = [
  { name: 'English', code: 'en', path: '/' },
  { name: 'Hindi', code: 'hi', path: '/hi/uttar-pradesh' },
  { name: 'Assamese', code: 'as', path: '/as/assam' },
  { name: 'Bangla', code: 'bn', path: '/bn/west-bengal' },
  { name: 'Gujarati', code: 'gu', path: '/gu/gujarat' },
  { name: 'Kannada', code: 'kn', path: '/kn/karnataka' },
  { name: 'Malayalam', code: 'ml', path: '/ml/kerala' },
  { name: 'Marathi', code: 'mr', path: '/mr/maharashtra' },
  { name: 'Odia', code: 'or', path: '/or/odisha' },
  { name: 'Punjabi', code: 'pa', path: '/pa/punjab' },
  { name: 'Tamil', code: 'ta', path: '/ta/tamil-nadu' },
  { name: 'Telugu', code: 'te', path: '/te/andhra-pradesh' },
  { name: 'Urdu', code: 'ur', path: '/ur/urdu', rightToLeft: true },
];

test.describe('ETV Bharat homepage', () => {
  test('loads the homepage with the logo, category menu, and trending topics', async ({ page }) => {
    const home = new HomePage(page);
    const response = await home.open();

    expect(response?.ok(), 'homepage should return a successful HTTP response').toBeTruthy();
    await expect(page).toHaveTitle(/\S/);
    await expect(home.logo).toBeVisible();
    await expect(home.categoryMenuLinks.first()).toBeVisible();

    const topicCount = await home.trendingTopics.count();
    expect(topicCount).toBeGreaterThanOrEqual(2);
    expect(topicCount).toBeLessThanOrEqual(4);
  });

  for (const language of languageHomepages) {
    test(`${language.name} homepage loads with news in the selected language`, async ({ page }) => {
      const home = new HomePage(page);
      const response = await home.open(language.path);

      expect(response?.ok(), `${language.name} homepage should load successfully`).toBeTruthy();
      await expect(page.locator('html')).toHaveAttribute('lang', language.code);
      await expect(page.locator('h1').first()).toHaveText(/\S/);

      const localizedArticle = page.locator(`a[href^="/${language.code}/"]`).filter({
        hasText: /\S/,
      });
      await expect(localizedArticle.first()).toBeVisible();

      if (language.rightToLeft) {
        await expect
          .poll(() => page.locator('body').evaluate((body) => getComputedStyle(body).direction))
          .toBe('rtl');
      }
    });
  }

  test('shows unique articles in Other Top Stories', async ({ page }) => {
    const home = new HomePage(page);
    await home.open();

    const storyHeadlines = page.locator('[class*="top-stories__item__title"]');
    await expect(home.otherTopStoriesHeading).toBeVisible();
    await expect(storyHeadlines.first()).toBeVisible();

    const headlines = (await storyHeadlines.allTextContents()).map((headline) => headline.trim());
    expect(headlines.every(Boolean)).toBe(true);
    expect(new Set(headlines).size).toBe(headlines.length);
  });

  test('homepage category sections contain four article headlines and a category link', async ({
    page,
  }) => {
    const home = new HomePage(page);
    await home.open();

    const sections = home.categorySections;
    expect(await sections.count()).toBeGreaterThan(0);

    for (let index = 0; index < (await sections.count()); index += 1) {
      const section = sections.nth(index);
      const heading = section.locator('h4');
      const articleHeadlines = section.locator('[class*="section-card__title-link-tag"]');

      await expect(heading).toHaveText(/\S/);
      await expect(articleHeadlines).toHaveCount(4);
    }

    const categoryMoreLinks = page.locator(
      '[class*="section-card__heading"] a[class*="section-anchor"][href^="/en/!"]',
    );
    expect(await categoryMoreLinks.count()).toBeGreaterThanOrEqual(await sections.count());
  });

  test('clicking a trending topic opens its topic listing', async ({ page }) => {
    const home = new HomePage(page);
    await home.open();

    const topic = home.trendingTopics.first();
    const topicHref = await topic.getAttribute('href');
    expect(topicHref).toMatch(/^\/en\/_/);
    if (!topicHref) {
      throw new Error('Trending topic link should have a destination URL');
    }

    await Promise.all([
      page.waitForURL((url) => url.pathname === topicHref, { waitUntil: 'domcontentloaded' }),
      topic.click({ noWaitAfter: true }),
    ]);

    await expect(page).toHaveURL(new RegExp(`${topicHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(page.locator('h1').first()).toHaveText(/\S/);
  });

  test('searching from the homepage displays results for the entered keyword', async ({ page }) => {
    const home = new HomePage(page);
    await home.open();
    await home.searchField.fill('sports');
    await home.searchField.press('Enter');

    await expect(page).toHaveURL(/\/search\/sports$/);
    await expect(page.getByRole('heading', { name: 'Search Results for: sports' })).toBeVisible();
  });

  test('clicking the Search button submits the homepage search', async ({ page }) => {
    const home = new HomePage(page);
    await home.open();
    await home.searchField.fill('sports');

    await Promise.all([
      page.waitForURL(/\/search\/sports$/, { waitUntil: 'domcontentloaded' }),
      page.getByTitle('Search', { exact: true }).click({ noWaitAfter: true }),
    ]);

    await expect(page.getByRole('heading', { name: 'Search Results for: sports' })).toBeVisible();
  });

  test('clicking the ETV Bharat logo from a category page returns to the homepage', async ({
    page,
  }) => {
    const home = new HomePage(page);
    await home.open('/en/!sports');
    await home.logo.locator('xpath=..').click();

    await expect(page).toHaveURL(/https:\/\/www\.etvbharat\.com\/?$/);
    await expect(home.logo).toBeVisible();
  });

  test('homepage can be scrolled to its footer links', async ({ page }) => {
    const home = new HomePage(page);
    await home.open();

    const footerHeading = page.getByRole('heading', { name: 'Quick Links / Policies' });
    await footerHeading.scrollIntoViewIfNeeded();
    await expect(footerHeading).toBeVisible();
  });
});
