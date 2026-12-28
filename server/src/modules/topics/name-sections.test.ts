import { ERROR_CODE } from '../../common/constants/error-codes';
import { nameSections } from './name-sections';

const SECTIONS = [{ title: 'Images', text: 'An image is a template.' }, { text: 'It runs.' }];

function nameWith(answer: unknown) {
  return nameSections({ generateJson: () => Promise.resolve(answer) }, 'Docker', SECTIONS);
}

describe('nameSections', () => {
  it('gives every section the title and minutes from the AI', async () => {
    const answer = {
      sections: [
        { number: 2, title: 'How containers run', minutes: 10 },
        { number: 1, title: 'What an image is', minutes: 5 },
      ],
    };

    await expect(nameWith(answer)).resolves.toEqual([
      { title: 'What an image is', minutes: 5 },
      { title: 'How containers run', minutes: 10 },
    ]);
  });

  it('names a section itself when the AI left it out', async () => {
    const answer = { sections: [{ number: 9, title: 'Other', minutes: 5 }] };

    await expect(nameWith(answer)).resolves.toEqual([
      { title: 'Images', minutes: 20 },
      { title: 'Part 2', minutes: 20 },
    ]);
  });

  it('never uses a title twice', async () => {
    const answer = { sections: [1, 2].map((number) => ({ number, title: 'Docker', minutes: 5 })) };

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
