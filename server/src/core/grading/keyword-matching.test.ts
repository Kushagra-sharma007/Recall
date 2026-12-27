import { hasKeywordsOf } from './keyword-matching';

const POINT = 'LLMs predict the next word';

describe('hasKeywordsOf', () => {
  it.each([
    'llms predict next word',
    'It PREDICTS words, one after the other. That is an LLMS thing!',
    'they predict the next thing',
  ])('finds the point in "%s"', (text) => {
    expect(hasKeywordsOf(POINT, text)).toBe(true);
  });

  it.each(['the', 'training builds the model', 'the next step'])(
    'does not find the point in "%s"',
    (text) => {
      expect(hasKeywordsOf(POINT, text)).toBe(false);
    },
  );

  it('never finds a point that has only short words', () => {
    expect(hasKeywordsOf('AI is new', 'AI is new')).toBe(false);
  });
});
