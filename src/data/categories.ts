export type Category = {
  menuLabel: string;
  routeSlug: string;
  breadcrumbLabel: string;
  headingText: string;
};

export const englishCategories = {
  national: {
    menuLabel: 'NATIONAL',
    routeSlug: 'bharat',
    breadcrumbLabel: 'Bharat',
    headingText: 'National News',
  },
  world: {
    menuLabel: 'WORLD',
    routeSlug: 'international',
    breadcrumbLabel: 'International',
    headingText: 'World News',
  },
  sports: {
    menuLabel: 'SPORTS',
    routeSlug: 'sports',
    breadcrumbLabel: 'Sports',
    headingText: 'Sports News',
  },
  entertainment: {
    menuLabel: 'ENTERTAINMENT',
    routeSlug: 'entertainment',
    breadcrumbLabel: 'Entertainment',
    headingText: 'Entertainment News',
  },
  opinion: {
    menuLabel: 'OPINION',
    routeSlug: 'opinion',
    breadcrumbLabel: 'Opinion',
    headingText: 'Opinion',
  },
  photos: {
    menuLabel: 'PHOTOS',
    routeSlug: 'photos',
    breadcrumbLabel: 'Photos',
    headingText: 'Photos',
  },
  health: {
    menuLabel: 'HEALTH',
    routeSlug: 'health',
    breadcrumbLabel: 'Health',
    headingText: 'Health News',
  },
  state: {
    menuLabel: 'STATE',
    routeSlug: 'state',
    breadcrumbLabel: 'State',
    headingText: 'State News',
  },
  business: {
    menuLabel: 'BUSINESS',
    routeSlug: 'business',
    breadcrumbLabel: 'Business',
    headingText: 'Business News',
  },
} satisfies Record<string, Category>;

export const englishCategoryList = Object.values(englishCategories);
