import { expect, test } from '../../src/fixtures/base.fixture';
import { LiveBlogArticlePage } from '../../src/pages/live-blog-article.page';

const monthNumbers: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

function parseFeedTimestamp(timestamp: string): number {
  const match = timestamp.match(
    /^(\d{1,2}):(\d{2})\s+(AM|PM),\s+(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\s+\(IST\)$/,
  );
  if (!match) {
    throw new Error(`Unexpected Live Blog timestamp: ${timestamp}`);
  }

  const [, hourText, minuteText, meridiem, dayText, monthText, yearText] = match;
  const month = monthNumbers[monthText!];
  if (month === undefined) {
    throw new Error(`Unexpected month in Live Blog timestamp: ${timestamp}`);
  }

  const hour = Number(hourText) % 12 + (meridiem === 'PM' ? 12 : 0);
  return Date.UTC(Number(yearText), month, Number(dayText), hour, Number(minuteText));
}

test.describe('Live Blog article type', () => {
  test('TC2: opens a Live Blog article successfully', async ({ page }) => {
    const liveBlog = new LiveBlogArticlePage(page);
    const selected = await liveBlog.openFirstEnglishLiveBlogArticle();

    expect(new URL(page.url()).pathname).toBe(selected.href);
    await expect(liveBlog.main).toBeVisible();
    await expect(liveBlog.title).toHaveText(selected.title);
    await expect(liveBlog.liveFeed).toHaveText(/LIVE FEED/i);
    await expect(liveBlog.entries.first()).toBeVisible();
  });

  test('TC3: displays the Live Blog article components', async ({ page }) => {
    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();

    await expect(liveBlog.title).toHaveText(/\S/);
    await expect(liveBlog.heroImage).toBeVisible();
    await expect(liveBlog.heroImageCaption).toHaveText(/\S/);
    await expect(liveBlog.author).toHaveText(/\S/);
    await expect(liveBlog.publishedDate).toContainText('IST');
    await expect(liveBlog.updatedDate).toContainText('IST');
    await expect(liveBlog.articleBody).toHaveText(/\S/);
    await expect(liveBlog.liveFeed).toBeVisible();
    await expect(liveBlog.entries.first().locator('.live_block_title')).toHaveText(/\S/);
    await expect(liveBlog.entryTimestamps.first()).toContainText('IST');
    await expect(liveBlog.tagLinks.first()).toHaveText(/\S/);
  });

  test('TC4: orders feed entries newest to oldest with IST timestamps', async ({ page }) => {
    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();

    const timestamps = (await liveBlog.entryTimestamps.allTextContents()).map((value) =>
      value.trim(),
    );
    expect(timestamps.length).toBeGreaterThan(1);
    const parsedTimestamps = timestamps.map(parseFeedTimestamp);
    expect(
      parsedTimestamps.every(
        (timestamp, index) => index === 0 || parsedTimestamps[index - 1]! >= timestamp,
      ),
    ).toBe(true);
  });

  test('TC5: receives new entries at the top during an ongoing Live Blog', async ({ page }) => {
    test.skip(true, 'Requires an active, seeded Live Blog receiving editor-published updates.');

    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();
  });

  test('TC6: displays available entry headlines, text, and media correctly', async ({ page }) => {
    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();

    const entries = liveBlog.entries;
    expect(await entries.count()).toBeGreaterThan(0);
    for (let index = 0; index < (await entries.count()); index += 1) {
      const entry = entries.nth(index);
      await expect(entry.locator('.live_block_title')).toHaveText(/\S/);
      await expect(entry.locator('#live_block_time')).toContainText('IST');
      await expect(entry.locator('p').filter({ hasText: /\S/ }).last()).toHaveText(/\S/);

      for (const image of await entry.locator('img').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
          .toBeGreaterThan(0);
      }

      const entryWidth = await entry.evaluate((element) => element.clientWidth);
      const oversizedMedia = await entry
        .locator('img, iframe, video')
        .evaluateAll((elements, width) =>
          elements.filter((element) => element.getBoundingClientRect().width > width + 1).length,
          entryWidth,
        );
      expect(oversizedMedia).toBe(0);
    }
  });

  test('TC7: keeps embedded social posts within the Live Blog layout', async ({ page }) => {
    test.skip(true, 'Requires a Live Blog fixture containing multiple embedded social posts.');

    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();
  });

  test('TC8: keeps existing feed timestamps stable after reload', async ({ page }) => {
    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();
    const beforeReload = await liveBlog.entryTimestamps.allTextContents();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(liveBlog.entryTimestamps).toHaveText(beforeReload);
  });

  test('TC9: shows the LIVE tag for an ongoing article in its listing', async ({ page }) => {
    test.skip(true, 'Requires a known ongoing Live Blog article with a current LIVE status.');

    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();
  });

  test('TC10: removes the LIVE tag from a completed article listing', async ({ page }) => {
    const liveBlog = new LiveBlogArticlePage(page);
    const selected = await liveBlog.openFirstEnglishLiveBlogArticle();
    await page.goto('/search/live%20blog', { waitUntil: 'domcontentloaded' });

    const archivedCard = page.locator('.category-card').filter({
      has: page.locator(`a[href="${selected.href}"]`),
    });
    await expect(archivedCard).toBeVisible();
    await expect(archivedCard.getByText('LIVE', { exact: true })).toHaveCount(0);
  });

  test('TC11: displays available non-Twitter social embeds without overflow', async ({ page }) => {
    test.skip(true, 'Requires a Live Blog fixture with Instagram, Facebook, or YouTube embeds.');

    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();
  });

  test('TC12: removes deleted entries from the Live Blog feed', async ({ page }) => {
    test.skip(true, 'Deleting a feed entry requires editor access and a seeded removable entry.');

    const liveBlog = new LiveBlogArticlePage(page);
    await liveBlog.openFirstEnglishLiveBlogArticle();
  });
});
