export type LocalizedEdition = {
  name: string;
  code: string;
  homepage: string;
  rightToLeft?: boolean;
};

export const localizedArticleEditions: LocalizedEdition[] = [
  { name: 'English', code: 'en', homepage: '/' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/uttar-pradesh' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/uttarakhand' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/chhattisgarh' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/jharkhand' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/bihar' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/delhi' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/madhya-pradesh' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/rajasthan' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/haryana' },
  { name: 'Hindi', code: 'hi', homepage: '/hi/himachal-pradesh' },
  { name: 'Assamese', code: 'as', homepage: '/as/assam' },
  { name: 'Bangla', code: 'bn', homepage: '/bn/west-bengal' },
  { name: 'Gujarati', code: 'gu', homepage: '/gu/gujarat' },
  { name: 'Kannada', code: 'kn', homepage: '/kn/karnataka' },
  { name: 'Malayalam', code: 'ml', homepage: '/ml/kerala' },
  { name: 'Marathi', code: 'mr', homepage: '/mr/maharashtra' },
  { name: 'Odia', code: 'or', homepage: '/or/odisha' },
  { name: 'Punjabi', code: 'pa', homepage: '/pa/punjab' },
  { name: 'Tamil', code: 'ta', homepage: '/ta/tamil-nadu' },
  { name: 'Telugu', code: 'te', homepage: '/te/andhra-pradesh' },
  { name: 'Telugu', code: 'te', homepage: '/te/telangana' },
  { name: 'Urdu', code: 'ur', homepage: '/ur/urdu', rightToLeft: true },
];
