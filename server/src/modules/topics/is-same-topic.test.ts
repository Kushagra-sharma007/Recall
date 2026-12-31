import { isSameTopic } from './is-same-topic';

const TOPIC = { title: 'React useEffect' };
const LINK_TOPIC = { title: 'An article', sourceUrl: 'https://example.com/article' };

describe('isSameTopic', () => {
  it('ignores capital letters and extra spaces', () => {
    expect(isSameTopic(TOPIC, ' react  useeffect ')).toBe(true);
  });

  it('is false for other words', () => {
    expect(isSameTopic(TOPIC, 'React useState')).toBe(false);
  });

  it('compares a link with the link of the topic', () => {
    expect(isSameTopic(LINK_TOPIC, 'example.com/article')).toBe(false);
    expect(isSameTopic(LINK_TOPIC, 'https://example.com/article')).toBe(true);
    expect(isSameTopic(LINK_TOPIC, 'https://example.com/other')).toBe(false);
  });
});
