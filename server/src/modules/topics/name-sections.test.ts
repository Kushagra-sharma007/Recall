import { ERROR_CODE } from '../../common/constants/error-codes';
import { LINK_CHARACTERS_PER_MINUTE } from '../../common/constants/links';
import { nameSections } from './name-sections';

const SECTIONS = [
  { title: 'Images', text: 'a'.repeat(LINK_CHARACTERS_PER_MINUTE * 8) },
  { text: 'It runs.' },
];

function nameWith(answer: unknown) {
  return nameSections({ generateJson: () => Promise.resolve(answer) }, 'Docker', SECTIONS);
}

describe('nameSections', () => {
  it('gives every section the title from the AI', async () => {
    const answer = {
      sections: [
        { number: 2, title: 'How containers run' },
        { number: 1, title: 'What an image is' },
      ],
    };

    await expect(nameWith(answer)).resolves.toMatchObject([
      { title: 'What an image is' },
      { title: 'How containers run' },
    ]);
  });

  it('gives longer sections more minutes, whatever the AI says', async () => {
    const answer = { sections: [{ number: 1, title: 'What an image is', minutes: 20 }] };

    await expect(nameWith(answer)).resolves.toMatchObject([{ minutes: 8 }, { minutes: 5 }]);
  });

  it('never gives a section more minutes than a part of a plan can have', async () => {
    const text = 'a'.repeat(LINK_CHARACTERS_PER_MINUTE * 100);
    const llm = { generateJson: () => Promise.resolve({ sections: [{ number: 1, title: 'A' }] }) };

    await expect(nameSections(llm, 'Docker', [{ text }])).resolves.toEqual([
      { title: 'A', minutes: 20 },
    ]);
  });

  it('names a section itself when the AI left it out', async () => {
    const answer = { sections: [{ number: 9, title: 'Other' }] };

    await expect(nameWith(answer)).resolves.toMatchObject([
      { title: 'Images' },
      { title: 'Part 2' },
    ]);
  });

  it('never uses a title twice', async () => {
    const answer = { sections: [1, 2].map((number) => ({ number, title: 'Docker' })) };

    await expect(nameWith(answer)).resolves.toMatchObject([
      { title: 'Docker' },
      { title: 'Docker (part 2)' },
    ]);
  });

  it('refuses a page that is not for learning', async () => {
    await expect(nameWith({ isLearningTopic: false })).rejects.toMatchObject({
      code: ERROR_CODE.NOT_LEARNING_TOPIC,
    });
  });
});
