import { buildGapQuestion } from './gap-question';

describe('buildGapQuestion', () => {
  it('leaves out the longest word of the key point', () => {
    expect(buildGapQuestion('LLMs predict the next word.')).toMatchObject({
      text: 'Fill in the missing word: LLMs _____ the next word.',
      modelAnswer: 'predict',
      answerPoints: ['predict'],
      explanation: 'LLMs predict the next word.',
    });
  });

  it('leaves the word out everywhere, so the question does not give it away', () => {
    expect(buildGapQuestion('A container is not a VM, a container is lighter').text).toBe(
      'Fill in the missing word: A _____ is not a VM, a _____ is lighter',
    );
  });

  it('finds words in other languages', () => {
    expect(buildGapQuestion('कंटेनर ऐप चलाता है').modelAnswer).toBe('कंटेनर');
  });
});
