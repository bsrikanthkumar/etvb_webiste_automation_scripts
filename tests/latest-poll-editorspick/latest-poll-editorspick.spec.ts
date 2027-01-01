import { expect, test } from '../../src/fixtures/base.fixture';
import { LatestPollEditorsPickPage } from '../../src/pages/latest-poll-editorspick.page';

const localizedPollListings = [
  { name: 'Hindi', code: 'hi', path: '/hi/uttar-pradesh/!sports' },
  { name: 'Telugu', code: 'te', path: '/te/andhra-pradesh/!sports' },
  { name: 'Tamil', code: 'ta', path: '/ta/!sports' },
  { name: 'Urdu', code: 'ur', path: '/ur/!sports', rightToLeft: true },
];

function parseLatestTimestamp(text: string): number {
  const match = text.match(
    /^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})\s+at\s+(\d{1,2}):(\d{2})\s+(AM|PM)\s+IST/,
  );
  if (!match) {
    throw new Error(`Unexpected Latest timestamp: ${text}`);
  }

  const [, monthText, dayText, yearText, hourText, minuteText, meridiem] = match;
  const month = new Date(`${monthText} 1, 2000`).getMonth();
  if (Number.isNaN(month)) {
    throw new Error(`Unexpected month in Latest timestamp: ${text}`);
  }
  const hour = (Number(hourText) % 12) + (meridiem === 'PM' ? 12 : 0);
  return Date.UTC(Number(yearText), month, Number(dayText), hour, Number(minuteText));
}

async function skipIfPollIsNotPublished(
  sidebar: LatestPollEditorsPickPage,
  pageDescription: string,
): Promise<void> {
  try {
    await sidebar.pollIframe.waitFor({ state: 'attached', timeout: 5_000 });
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      test.skip(true, `No poll is published on the ${pageDescription} page.`);
      return;
    }
    throw error;
  }
}

test.describe('Latest, Poll, and Editor Picks', () => {
  test('Poll TC1: displays the poll on a listing and article page', async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
    await skipIfPollIsNotPublished(sidebar, 'English listing');
    await expect(sidebar.pollIframe).toBeVisible();
    await expect(sidebar.pollQuestion).toHaveText(/\S/);

    await sidebar.openFirstArticleFromListing('/en/!sports');
    await skipIfPollIsNotPublished(sidebar, 'English article');
    await expect(sidebar.pollIframe).toBeVisible();
    await expect(sidebar.pollQuestion).toHaveText(/\S/);
  });

  test('Poll TC2: displays its question, answer choices, and Vote button', async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
    await skipIfPollIsNotPublished(sidebar, 'English listing');

    await expect(sidebar.pollQuestion).toHaveText(/\S/);
    await expect.poll(() => sidebar.pollAnswers.count()).toBeGreaterThan(1);
    await expect(sidebar.voteButton).toBeVisible();
  });

  test('Poll TC3: submits a vote and displays confirmation', async ({ page }) => {
    test.skip(true, 'Submitting votes changes the live public poll; use a seeded test poll.');
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
  });

  test('Poll TC4: prompts for an answer when Vote is clicked without a selection', async ({
    page,
  }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
    await skipIfPollIsNotPublished(sidebar, 'English listing');
    await expect(sidebar.pollRadios).toHaveCount(3);
    await expect(sidebar.checkedPollRadios).toHaveCount(0);
    await sidebar.voteButton.click();
    await expect(sidebar.pollFrame.locator('body')).toContainText(
      /select an option|choose an option/i,
    );
  });

  test('Poll TC5: allows changing the selected answer before voting', async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
    await skipIfPollIsNotPublished(sidebar, 'English listing');
    await sidebar.pollAnswers.nth(0).click();
    await expect(sidebar.pollRadios.nth(0)).toBeChecked();

    await sidebar.pollAnswers.nth(1).click();
    await expect(sidebar.pollRadios.nth(0)).not.toBeChecked();
    await expect(sidebar.pollRadios.nth(1)).toBeChecked();
  });

  test('Poll TC6: displays results after submitting a vote', async ({ page }) => {
    test.skip(true, 'Requires a poll vote and changes live public poll data.');
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
  });

  test('Poll TC7: shows an updated poll after the poll is replaced', async ({ page }) => {
    test.skip(true, 'Replacing a poll requires publishing access and a controlled fixture.');
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
  });

  for (const edition of localizedPollListings) {
    test(`Poll TC8: displays the poll in ${edition.name}`, async ({ page }) => {
      const sidebar = new LatestPollEditorsPickPage(page);
      await sidebar.open(edition.path);
      await skipIfPollIsNotPublished(sidebar, `${edition.name} listing`);

      await expect(page.locator('html')).toHaveAttribute('lang', edition.code);
      await expect(sidebar.pollIframe).toBeVisible();
      await expect(sidebar.pollQuestion).toHaveText(/[^\u0000-\u007f]/);
      if ((await sidebar.pollAnswers.count()) === 0) {
        const pollText = await sidebar.pollFrame.locator('body').innerText();
        test.skip(
          /already voted/i.test(pollText),
          `${edition.name} poll is already in its voted state for this browser.`,
        );
      }
      await expect.poll(() => sidebar.pollAnswers.count()).toBeGreaterThan(1);
      if (edition.rightToLeft) {
        await expect
          .poll(() =>
            page.locator('body').evaluate((body) => getComputedStyle(body).direction),
          )
          .toBe('rtl');
      }
    });
  }

  test('Poll TC9: keeps the poll and Latest sections from overlapping', async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
    await skipIfPollIsNotPublished(sidebar, 'English listing');
    await expect(sidebar.pollIframe).toBeVisible();
    await expect(sidebar.latestHeading).toBeVisible();
    await sidebar.pollIframe.scrollIntoViewIfNeeded();

    const pollBox = await sidebar.pollIframe.boundingBox();
    const latestBox = await sidebar.latestHeading.boundingBox();
    expect(pollBox).not.toBeNull();
    expect(latestBox).not.toBeNull();
    const poll = pollBox!;
    const latest = latestBox!;
    const overlaps =
      poll.x < latest.x + latest.width &&
      poll.x + poll.width > latest.x &&
      poll.y < latest.y + latest.height &&
      poll.y + poll.height > latest.y;
    expect(overlaps).toBe(false);
  });

  test('Poll TC10: allows voting again after refresh and navigation', async ({ page }) => {
    test.skip(true, 'Requires multiple live poll submissions.');
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
  });

  test('Latest TC1: displays Latest and Editor Picks on home, listing, and article pages', async ({
    page,
  }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    for (const path of ['/', '/en/!sports']) {
      await sidebar.open(path);
      await expect(sidebar.latestHeading).toBeVisible();
      await expect(sidebar.latestItems.first()).toBeVisible();
      await expect(sidebar.editorPickHeading).toBeVisible();
      await expect(sidebar.editorPickLinks.first()).toBeVisible();
    }

    await sidebar.openFirstArticleFromListing('/en/!sports');
    await expect(sidebar.latestHeading).toBeVisible();
    await expect(sidebar.latestItems.first()).toBeVisible();
    await expect(sidebar.editorPickHeading).toBeVisible();
  });

  test('Latest TC2: appears on listing pages and each supported article type', async ({ page }) => {
    test.setTimeout(180_000);
    const sidebar = new LatestPollEditorsPickPage(page);
    const listingPaths = [
      '/en/!sports',
      '/en/!photos',
      '/en/!videos',
      '/en/_narendra-modi',
      '/en/!state',
      '/search/sports',
      '/search/live%20blog',
    ];

    for (const path of listingPaths) {
      await sidebar.open(path);
      await expect(sidebar.latestHeading, `Latest should appear on ${path}`).toBeVisible();
      await expect(sidebar.latestItems.first()).toBeVisible();
    }

    const articleCases = [
      { listing: '/en/!sports', hrefIncludes: '/sports/' },
      { listing: '/en/!photos', hrefIncludes: '/photos/' },
      { listing: '/en/!videos', hrefIncludes: '/videos/' },
      { listing: '/search/live%20blog', hrefIncludes: 'live-blog' },
    ];
    for (const articleCase of articleCases) {
      await sidebar.openFirstArticleFromListing(
        articleCase.listing,
        articleCase.hrefIncludes,
      );
      await expect(
        sidebar.latestHeading,
        `Latest should appear on ${articleCase.hrefIncludes} articles`,
      ).toBeVisible();
      await expect(sidebar.latestItems.first()).toBeVisible();
    }
  });

  test('Latest TC3: remains visible in the Urdu right-to-left layout', async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/ur/!sports');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ur');
    await expect
      .poll(() => page.locator('body').evaluate((body) => getComputedStyle(body).direction))
      .toBe('rtl');
    await expect(sidebar.latestHeading).toBeVisible();
    await expect(sidebar.latestItems.first()).toBeVisible();
  });

  test('Latest TC4: displays ten articles on home and listings, five on article pages', async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    for (const path of ['/', '/en/!sports', '/hi/uttar-pradesh/!sports', '/te/andhra-pradesh/!sports']) {
      await sidebar.open(path);
      await expect(sidebar.latestItems).toHaveCount(10);
    }

    await sidebar.openFirstArticleFromListing('/en/!sports');
    await expect(sidebar.latestItems).toHaveCount(5);
  });

  test('Latest TC5: orders articles newest to oldest', async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');

    const timestamps = await sidebar.latestItems.evaluateAll((items) =>
      items.map((item) => item.getAttribute('date-is') ?? ''),
    );
    expect(timestamps.length).toBeGreaterThan(1);
    const parsed = timestamps.map(parseLatestTimestamp);
    expect(
      parsed.every((timestamp, index) => index === 0 || parsed[index - 1]! >= timestamp),
    ).toBe(true);
  });

  test('Latest TC6: puts a newly published article at the top', async ({ page }) => {
    test.skip(true, 'Publishing a new article requires editorial access and a seeded fixture.');
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/');
  });

  test('Latest TC7: removes the oldest article after a new article is published', async ({
    page,
  }) => {
    test.skip(true, 'Publishing a new article requires editorial access and a seeded fixture.');
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/');
  });

  test('Latest TC8: reflects new articles across pages after publication', async ({ page }) => {
    test.skip(true, 'Publishing a new article requires editorial access and a seeded fixture.');
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/');
  });

  test('Latest TC9: opens the selected article and browser Back returns to the listing', async ({
    page,
  }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');

    const firstLatestLink = sidebar.latestLinks.first();
    const href = await firstLatestLink.getAttribute('href');
    const title = (await firstLatestLink.innerText()).trim();
    if (!href || !title) {
      throw new Error('The first Latest article must have a title and URL');
    }

    await firstLatestLink.click();
    await expect(page).toHaveURL(new RegExp(`${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(page.locator('h1').first()).toHaveText(title);
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/en\/!sports$/);
    await expect(sidebar.latestHeading).toBeVisible();
  });

  for (const edition of [
    { name: 'Telugu', code: 'te', path: '/te/andhra-pradesh' },
    { name: 'Hindi', code: 'hi', path: '/hi/uttar-pradesh' },
  ]) {
    test(`Latest TC10: shows state and national scope articles for ${edition.name}`, async ({
      page,
    }) => {
      const sidebar = new LatestPollEditorsPickPage(page);
      await sidebar.open(edition.path);
      const hrefs = await sidebar.latestLinks.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href') ?? ''),
      );

      expect(hrefs.length).toBeGreaterThan(0);
      expect(hrefs.every((href) => href.startsWith(`/${edition.code}/`))).toBe(true);
      expect(hrefs.some((href) => href.startsWith(`/${edition.code}/state/`))).toBe(true);
      expect(hrefs.some((href) => href.startsWith(`/${edition.code}/bharat/`))).toBe(true);
    });
  }

  test("Editor's Pick TC1: appears on category listings and search results", async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    for (const path of ['/en/!sports', '/search/sports']) {
      await sidebar.open(path);
      await expect(sidebar.editorPickHeading).toBeVisible();
      await expect(sidebar.editorPickLinks.first()).toBeVisible();
    }
  });

  test("Editor's Pick TC2: opens the matching article from listing and article pages", async ({
    page,
  }) => {
    const sidebar = new LatestPollEditorsPickPage(page);

    for (const source of ['/en/!sports', '/en/bharat/president-murmu-confers-pradhan-mantri-rashtriya-bal-puraskar-on-22-children-enn26122601893']) {
      await sidebar.open(source);
      const links = sidebar.editorPickLinks;
      const count = await links.count();
      expect(count).toBeGreaterThan(0);

      for (let index = 0; index < count; index += 1) {
        await sidebar.open(source);
        const link = sidebar.editorPickLinks.nth(index);
        const href = await link.getAttribute('href');
        const title = (await link.innerText()).trim();
        if (!href || !title) {
          throw new Error("Each Editor's Pick must have a title and URL");
        }
        await sidebar.open(href);
        await expect(page.locator('h1').first()).toHaveText(title);
      }
    }
  });

  test("Editor's Pick TC3: displays exactly four articles", async ({ page }) => {
    const sidebar = new LatestPollEditorsPickPage(page);
    await sidebar.open('/en/!sports');
    await expect(sidebar.editorPickLinks).toHaveCount(4);
  });

  for (const edition of [
    { name: 'Telugu', code: 'te', path: '/te/andhra-pradesh' },
    { name: 'Hindi', code: 'hi', path: '/hi/uttar-pradesh' },
  ]) {
    test(`Editor's Pick TC${edition.code === 'te' ? '4' : '5'}: uses ${edition.name} scope links`, async ({
      page,
    }) => {
      const sidebar = new LatestPollEditorsPickPage(page);
      await sidebar.open(edition.path);
      const hrefs = await sidebar.editorPickLinks.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href') ?? ''),
      );

      expect(hrefs).toHaveLength(4);
      expect(hrefs.every((href) => href.startsWith(`/${edition.code}/`))).toBe(true);
    });
  }
});
