import { test, expect } from '../../src/fixtures/base.fixture';

test('ETV Bharat homepage responds successfully', async ({ homePage, page }) => {
  const response = await homePage.open();

  expect(response?.ok(), 'homepage should return a successful HTTP response').toBeTruthy();
  await expect(page).toHaveTitle(/\S/);
});
