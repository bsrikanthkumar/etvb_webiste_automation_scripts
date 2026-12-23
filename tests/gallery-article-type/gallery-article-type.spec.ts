import { expect, test } from '../../src/fixtures/base.fixture';
import { localizedArticleEditions } from '../../src/data/localized-editions';
import { GalleryArticlePage } from '../../src/pages/gallery-article.page';

test.describe('Gallery article type', () => {
  for (const edition of localizedArticleEditions) {
    const editionPath = edition.homepage.split('/').filter(Boolean).pop() ?? edition.code;
    const editionName =
      edition.code === 'en' ? 'English' : `${edition.name} - ${editionPath}`;

    test(`${editionName} gallery article passes all gallery checks`, async ({ page }) => {
      test.setTimeout(180_000);
      const gallery = new GalleryArticlePage(page);

      const selectedArticle = await test.step(
        'Navigate from the Photos category to a gallery article',
        () =>
          gallery.openFirstLocalizedGalleryArticle(edition.code, edition.homepage),
      );
      expect(new URL(page.url()).pathname).toBe(selectedArticle.href);

      await test.step('Verify gallery article details and layout', async () => {
        await expect(gallery.main).toBeVisible();
        await expect(gallery.title).toHaveText(selectedArticle.title);
        await expect(gallery.thumbnail).toBeVisible();
        await expect(gallery.thumbnail).toHaveAttribute('alt', /\S/);
        await expect(gallery.thumbnail).toHaveAttribute('title', /\S/);
        await expect
          .poll(() =>
            gallery.thumbnail.evaluate((image) => (image as HTMLImageElement).naturalWidth),
          )
          .toBeGreaterThan(0);
        await expect(gallery.thumbnailDescription).toHaveText(/\S/);
        await expect(gallery.author).toHaveText(/\S/);
        await expect(gallery.publishedDate).toContainText('IST');
        await expect(gallery.readTime).toHaveText(/\d+\s+Min Read/i);
        await expect(gallery.tagLinks.first()).toHaveText(/\S/);
        await expect(gallery.galleryImages.first()).toBeVisible();
        const photoCount = await gallery.galleryImages.count();
        const captions = await gallery.galleryCaptions.allTextContents();
        const missingCaptions = captions
          .map((caption, index) => (caption.trim() ? -1 : index + 1))
          .filter((index) => index !== -1);
        expect.soft(
          captions.length,
          'each gallery photo should have a corresponding caption',
        ).toBe(photoCount);
        expect.soft(
          missingCaptions,
          'all gallery photos should display a caption',
        ).toEqual([]);

        const credits = (await gallery.galleryCredits.allTextContents()).map((credit) =>
          credit.trim(),
        );
        expect.soft(
          credits.length,
          'each gallery photo should have a corresponding credit',
        ).toBe(photoCount);
        expect.soft(
          credits.every(Boolean),
          'all gallery photos should display a credit',
        ).toBe(true);

        const dimensions = await page.evaluate(() => ({
          viewportWidth: document.documentElement.clientWidth,
          pageWidth: document.documentElement.scrollWidth,
        }));
        expect(dimensions.pageWidth).toBeLessThanOrEqual(dimensions.viewportWidth + 1);
      });

      await test.step('Verify every gallery photo loads', async () => {
        await expect(gallery.galleryImages.first()).toBeVisible();
        const photoCount = await gallery.galleryImages.count();
        expect(photoCount).toBeGreaterThan(1);

        for (let index = 0; index < photoCount; index += 1) {
          const photo = gallery.galleryImages.nth(index);
          await photo.scrollIntoViewIfNeeded();
          await expect
            .poll(
              () => photo.evaluate((image) => (image as HTMLImageElement).naturalWidth),
              { timeout: 15_000 },
            )
            .toBeGreaterThan(0);
        }
      });

      await test.step('Select a photo from the gallery list', async () => {
        const photos = await gallery.galleryImages.evaluateAll((images) =>
          images.map((image) => ({
            src: image.getAttribute('src') ?? '',
            caption: image.getAttribute('title')?.trim() ?? '',
          })),
        );
        const photoIndex = photos.findIndex((photo) => photo.src && photo.caption);
        const photo = photos[photoIndex];
        if (!photo || !photo.src || !photo.caption) {
          throw new Error('At least one gallery photo must include a source and caption');
        }

        const selectedPhoto = gallery.galleryImages.nth(photoIndex);
        await gallery.galleryImageTriggers.nth(photoIndex).click();
        await expect(gallery.viewer).toBeVisible();
        await expect(gallery.viewerImage).toHaveAttribute('src', photo.src);
        await expect(gallery.viewerCaption).toHaveText(photo.caption);
        await expect
          .poll(() =>
            gallery.viewerImage.evaluate((image) => (image as HTMLImageElement).naturalWidth),
          )
          .toBeGreaterThan(0);
        await gallery.closeViewerButton.click();
        await expect(gallery.viewer).toBeHidden();
        await expect(gallery.main).toBeVisible();
      });

      await test.step('Navigate next and previous through the full gallery', async () => {
        const photos = await gallery.galleryImages.evaluateAll((images) =>
          images.map((image) => ({
            src: image.getAttribute('src') ?? '',
            caption: image.getAttribute('title')?.trim() ?? '',
          })),
        );
        expect(photos.every((photo) => photo.src)).toBe(true);

        await gallery.galleryImageTriggers.first().click();
        await expect(gallery.viewer).toBeVisible();
        await expect(gallery.viewerImage).toHaveAttribute('src', photos[0]!.src);
        await expect(gallery.viewerCaption).toHaveText(photos[0]!.caption);

        for (let index = 1; index < photos.length; index += 1) {
          await gallery.nextPhotoButton.click();
          await expect(gallery.viewerImage).toHaveAttribute('src', photos[index]!.src);
          await expect(gallery.viewerCaption).toHaveText(photos[index]!.caption);
        }

        await gallery.nextPhotoButton.click();
        await expect(gallery.viewerImage).toHaveAttribute('src', photos[0]!.src);
        await expect(gallery.viewerCaption).toHaveText(photos[0]!.caption);

        await gallery.previousPhotoButton.click();
        const lastPhoto = photos[photos.length - 1]!;
        await expect(gallery.viewerImage).toHaveAttribute('src', lastPhoto.src);
        await expect(gallery.viewerCaption).toHaveText(lastPhoto.caption);

        for (let index = photos.length - 2; index >= 0; index -= 1) {
          await gallery.previousPhotoButton.click();
          await expect(gallery.viewerImage).toHaveAttribute('src', photos[index]!.src);
          await expect(gallery.viewerCaption).toHaveText(photos[index]!.caption);
        }
      });

      await test.step('Close the selected photo and return to article details', async () => {
        await gallery.closeViewerButton.click();
        await expect(gallery.viewer).toBeHidden();
        await expect(gallery.main).toBeVisible();
        await expect(gallery.title).toHaveText(selectedArticle.title);
      });

      await test.step('Verify gallery content has no social links or video embeds', async () => {
        await expect(
          gallery.galleryContent.locator(
            'a[href*="facebook.com"], a[href*="instagram.com"], a[href*="twitter.com"], a[href*="x.com"], a[href*="whatsapp.com"], a[href*="youtube.com"], a[href*="t.me"]',
          ),
        ).toHaveCount(0);
        await expect(
          gallery.galleryContent.locator('video, iframe, [class*="video"]'),
        ).toHaveCount(0);
      });
    });
  }
});
