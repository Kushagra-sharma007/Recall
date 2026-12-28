import { INPUT_TYPE } from '../../common/constants/topics';
import { getLinkType, looksLikeLink, parseLink } from './link';

describe('parseLink', () => {
  it.each([
    ['https://react.dev/learn', 'https://react.dev/learn'],
    ['www.example.com/a', 'https://www.example.com/a'],
    ['youtu.be/aircAruvnKk', 'https://youtu.be/aircAruvnKk'],
  ])('reads %s as a link', (input, href) => {
    expect(parseLink(input)?.href).toBe(href);
  });

  it.each(['Node.js', 'TCP/IP', 'How https:// links work', 'https://', 'https://a.com and b'])(
    'does not read "%s" as a link',
    (input) => {
      expect(parseLink(input)).toBeUndefined();
    },
  );
});

describe('looksLikeLink', () => {
  it('also recognises a link with a mistake in it', () => {
    expect(looksLikeLink('https://a.com and b')).toBe(true);
  });
});

describe('getLinkType', () => {
  it.each([
    ['https://www.youtube.com/watch?v=aircAruvnKk', INPUT_TYPE.YOUTUBE_LINK],
    ['https://youtu.be/aircAruvnKk', INPUT_TYPE.YOUTUBE_LINK],
    ['https://notyoutube.com/watch', INPUT_TYPE.ARTICLE_LINK],
  ])('%s is a %s', (link, inputType) => {
    expect(getLinkType(new URL(link))).toBe(inputType);
  });
});
