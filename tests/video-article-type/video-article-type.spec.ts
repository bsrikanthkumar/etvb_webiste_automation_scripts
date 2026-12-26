import { expect, test } from '../../src/fixtures/base.fixture';
import { VideoArticlePage } from '../../src/pages/video-article.page';

const localizedVideoEditions = [
  { name: 'Hindi', code: 'hi', homepage: '/hi/uttar-pradesh' },
  { name: 'Tamil', code: 'ta', homepage: '/ta/tamil-nadu' },
  { name: 'Telugu', code: 'te', homepage: '/te/andhra-pradesh' },
  { name: 'Urdu', code: 'ur', homepage: '/ur/urdu', rightToLeft: true },
];

test.describe('Video article type', () => {
  test('TC2: opens a video article from the Videos category', async ({ page }) => {
    const article = new VideoArticlePage(page);
    const selectedArticle = await article.openFirstVideoArticle('en', '/', true);

    expect(new URL(page.url()).pathname).toBe(selectedArticle.href);
    await expect(article.title).toHaveText(selectedArticle.title);
    await expect(article.player).toBeVisible();
    await expect(article.categoryBreadcrumb).toHaveText(/\S/);
  });

  test('TC3: displays the video article components', async ({ page }) => {
    const article = new VideoArticlePage(page);
    await article.openFirstVideoArticle('en', '/');

    await expect(article.title).toHaveText(/\S/);
    await expect(article.videoLabel).toHaveText(/\S/);
    await expect(article.categoryBreadcrumb).toHaveText(/\S/);
    await expect(article.player).toBeVisible();
    await expect(article.player).toHaveAttribute('title', /\S/);
    await expect(article.playerFrame.locator('button.button_play')).toBeVisible();
    await expect(article.authorName).toHaveText(/\S/);
    await expect(article.publishedDate).toContainText('IST');
    await expect(article.readTime).toHaveText(/\d+\s+Min Read/i);
    await expect(article.tagLinks.first()).toHaveText(/\S/);
  });

  test('TC4: displays exactly one video player', async ({ page }) => {
    const article = new VideoArticlePage(page);
    await article.openFirstVideoArticle('en', '/');

    await expect(article.player).toHaveCount(1);
    await expect(article.player).toBeVisible();
  });

  test('TC5: loads and plays the article video', async ({ page }) => {
    const article = new VideoArticlePage(page);
    await article.openFirstVideoArticle('en', '/');

    await article.startPlayback();
    await expect
      .poll(() => article.currentTime())
      .toBeGreaterThan(0);
  });

  test('TC6: supports play, pause, seek, mute, and unmute controls', async ({ page }) => {
    const article = new VideoArticlePage(page);
    await article.openFirstVideoArticle('en', '/');
    await article.startPlayback();
    await article.player.hover();

    const playbackButton = article.playerFrame.locator('button.playback_button');
    await expect(playbackButton).toBeVisible();
    await playbackButton.click();
    await expect.poll(() => article.isPaused()).toBe(true);

    await playbackButton.click();
    await expect.poll(() => article.isPlaying()).toBe(true);

    const initialTime = await article.currentTime();
    const seekSlider = article.playerFrame.getByLabel('Video progress');
    await expect(seekSlider).toBeVisible();
    await seekSlider.focus();
    await seekSlider.press('ArrowRight');
    await expect
      .poll(() => article.currentTime())
      .toBeGreaterThan(initialTime);

    const muteButton = article.playerFrame.locator('button.mute_toggle_button');
    await muteButton.click();
    await expect.poll(() => article.isMuted()).toBe(true);
    await muteButton.click();
    await expect.poll(() => article.isMuted()).toBe(false);
  });

  test('TC7: enters and exits full-screen mode', async ({ page }) => {
    const article = new VideoArticlePage(page);
    await article.openFirstVideoArticle('en', '/');
    await article.startPlayback();
    await article.player.hover();

    const fullscreenButton = article.playerFrame.getByRole('button', {
      name: /full.?screen/i,
    });
    await fullscreenButton.click();
    await expect
      .poll(() => page.evaluate(() => Boolean(document.fullscreenElement)))
      .toBe(true);

    await article.player.hover();
    await fullscreenButton.click();
    await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
  });

  for (const edition of localizedVideoEditions) {
    test(`TC8: ${edition.name} video article is localized and plays`, async ({ page }) => {
      const article = new VideoArticlePage(page);
      await article.openFirstVideoArticle(edition.code, edition.homepage);

      await expect(page.locator('html')).toHaveAttribute('lang', edition.code);
      await expect(article.title).toHaveText(/\S/);
      await expect(article.videoLabel).toHaveText(/\S/);
      await expect(article.categoryBreadcrumb).toHaveText(/\S/);
      await expect(article.player).toBeVisible();

      if (edition.rightToLeft) {
        await expect
          .poll(() => article.main.evaluate((main) => getComputedStyle(main).direction))
          .toBe('rtl');
      }

      await article.startPlayback();
    });
  }

  test('TC9: article content has no social links or images', async ({ page }) => {
    const article = new VideoArticlePage(page);
    await article.openFirstVideoArticle('en', '/');

    await expect(article.articleContent.first()).toBeVisible();
    await expect(
      article.articleContent.locator(
        'a[href*="facebook.com"], a[href*="instagram.com"], a[href*="twitter.com"], a[href*="x.com"], a[href*="whatsapp.com"], a[href*="youtube.com"], a[href*="t.me"]',
      ),
    ).toHaveCount(0);
    await expect(article.articleContent.locator('img')).toHaveCount(0);
  });
});
