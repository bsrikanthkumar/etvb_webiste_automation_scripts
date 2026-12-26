import { test, expect } from '../../src/fixtures/base.fixture';
import { FooterPage } from '../../src/pages/footer.page';

const footerLinks = [
  { name: 'CONTACT US', path: '/contact-us' },
  { name: 'ABOUT US', path: '/about-us' },
  { name: 'AUTHORS', path: '/authors-desk' },
  { name: 'CSR POLICY', path: '/csr-policy' },
  { name: 'PRIVACY POLICY', path: '/privacy-policy' },
  { name: 'CODE OF ETHICS', path: '/code-of-ethics' },
  { name: 'TERMS & CONDITIONS', path: '/terms-of-services' },
  { name: 'AWARDS', path: '/awards' },
];

test.describe('Footer', () => {
  test('TC1: displays the Quick Links / Policies section', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openFooter();

    await expect(footer.quickLinksHeading).toBeVisible();
  });

  test('TC2: displays all eight footer links', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openFooter();

    await expect(footer.quickLinks).toHaveCount(footerLinks.length);
    for (const link of footerLinks) {
      await expect(
        footer.quickLinksSection.getByRole('link', { name: link.name, exact: true }),
      ).toBeVisible();
    }
  });

  test('TC3: the header logo returns to the homepage from footer destination pages', async ({
    page,
  }) => {
    const footer = new FooterPage(page);
    const destinations = footerLinks.filter((link) => link.path !== '/authors-desk');

    for (const destination of destinations) {
      await footer.open(destination.path);
      await footer.homeLogo.click();
      await expect(page).toHaveURL(/https:\/\/www\.etvbharat\.com\/?$/);
      await expect(footer.homeLogo).toBeVisible();
    }
  });

  test('TC4: Contact Us footer link opens the Contact Us page', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('CONTACT US');

    await expect(page).toHaveURL(/\/contact-us$/);
    await expect(page).toHaveTitle(/Contact Us/i);
    await expect(page.getByText('CORPORATE OFFICE', { exact: true })).toBeVisible();
  });

  test('TC5: Open in Maps points to Google Maps and opens it in a new tab', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('CONTACT US');

    const mapsLink = footer.mapsFrame.getByRole('link', { name: /Open in Maps/ });
    await expect(mapsLink).toBeVisible();
    await expect(mapsLink).toHaveAttribute('href', /^https:\/\/maps\.google\.com\//);
    await expect(mapsLink).toHaveAttribute('target', '_blank');

    const mapsPagePromise = page.waitForEvent('popup');
    await mapsLink.click();
    const mapsPage = await mapsPagePromise;
    await expect(mapsPage).toHaveURL(
      /^https:\/\/(?:maps\.google\.com\/|www\.google\.com\/maps\/?)(?:\?|$)/,
    );
  });

  test('TC6: About Us footer link opens the About Us page', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('ABOUT US');

    await expect(page).toHaveURL(/\/about-us$/);
    await expect(page).toHaveTitle('About Us');
  });

  test('TC7: About Us displays its company information', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('ABOUT US');

    const aboutContent = page.locator('[class*="about__content"]');
    await expect(aboutContent).toContainText('ETV Bharat');
    await expect(aboutContent).toContainText('Ushodaya Enterprises');
  });

  test('TC8: CSR Policy footer link opens the CSR Policy page', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('CSR POLICY');

    await expect(page).toHaveURL(/\/csr-policy$/);
    await expect(page).toHaveTitle(/CSR Policy/i);
  });

  test('TC9: CSR Policy displays its policy sections', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('CSR POLICY');

    const content = page.locator('main');
    await expect(content.getByRole('heading', { name: /CSR POLICY UPDATED/i })).toBeVisible();
    await expect(content.getByRole('heading', { name: '1. Introduction' })).toBeVisible();
    await expect(content.getByRole('heading', { name: /CSR PROJECTS/i })).toBeVisible();
  });

  test('TC10: Privacy Policy footer link opens the Privacy Policy page', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('PRIVACY POLICY');

    await expect(page).toHaveURL(/\/privacy-policy$/);
    await expect(page).toHaveTitle('Privacy Policy');
  });

  test('TC11: Privacy Policy displays its main policy sections', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('PRIVACY POLICY');

    await expect(page.getByRole('heading', { name: 'PRIVACY POLICY' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /INFORMATION RECEIVED, COLLECTED/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /INFORMATION SUPPLIED BY USERS/ })).toBeVisible();
  });

  test('TC12: Code of Ethics footer link opens the Code of Ethics page', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('CODE OF ETHICS');

    await expect(page).toHaveURL(/\/code-of-ethics$/);
    await expect(page).toHaveTitle('Code-Of-Ethics');
  });

  test('TC13: Code of Ethics displays its ethics sections', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('CODE OF ETHICS');

    const content = page.locator('main');
    await expect(content.getByRole('heading', { name: 'Code of Ethics' })).toBeVisible();
    await expect(content.getByRole('heading', { name: /I\. Financial reporting/ })).toBeVisible();
    await expect(content.getByRole('heading', { name: /VII\. Hatred/ })).toBeVisible();
    await expect(content.getByRole('heading')).toHaveCount(8);
  });

  test('TC14: Terms & Conditions footer link opens the Terms page', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('TERMS & CONDITIONS');

    await expect(page).toHaveURL(/\/terms-of-services$/);
    await expect(page).toHaveTitle('Terms-Of-Services');
  });

  test('TC15: Terms & Conditions displays its terms sections', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('TERMS & CONDITIONS');

    const content = page.locator('main');
    await expect(content.getByRole('heading', { name: 'Terms Of Services' })).toBeVisible();
    await expect(content.getByRole('heading', { name: /1\. Use and access/ })).toBeVisible();
    await expect(content).toContainText('11. ERRORS AND DISCREPANCIES');
  });

  test('TC16: Awards footer link opens the Awards page', async ({ page }) => {
    const footer = new FooterPage(page);
    await footer.openQuickLink('AWARDS');

    await expect(page).toHaveURL(/\/awards$/);
    await expect(page).toHaveTitle(/Awards & Recognition/i);
    await expect(page.getByRole('heading', { name: 'Awards & Recognition' })).toBeVisible();
  });
});
