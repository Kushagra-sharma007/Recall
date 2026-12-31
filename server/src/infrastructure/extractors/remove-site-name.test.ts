import { removeSiteName } from './remove-site-name';

const MDN = { siteName: 'MDN Web Docs', url: new URL('https://developer.mozilla.org/functions') };
const WIKIPEDIA = { siteName: '', url: new URL('https://en.wikipedia.org/wiki/Docker') };

describe('removeSiteName', () => {
  it.each([
    ['Functions - JavaScript | MDN', MDN, 'Functions - JavaScript'],
    ['World War II - Wikipedia', WIKIPEDIA, 'World War II'],
  ])('shortens "%s"', (title, website, shortTitle) => {
    expect(removeSiteName(title, website)).toBe(shortTitle);
  });

  it.each(['Docker | Images and containers', 'Arrays | M', 'Self-hosting', 'MDN', ''])(
    'keeps "%s", because it does not end with the name of the website',
    (title) => {
      expect(removeSiteName(title, MDN)).toBe(title);
    },
  );
});
