import { getInvalidFields } from '../../testing/get-invalid-fields';
import { LessonModel } from './lesson.model';

const validLesson = {
  userId: 'learner-1',
  topicId: 'topic-1',
  title: 'What is Docker',
  overview: 'Docker runs apps in containers.',
  keyPoints: ['A container holds an app and what it needs'],
  example: 'A lunch box with the whole meal in it.',
  commonMistakes: ['A container is a virtual machine'],
  sources: [{ title: 'Docker docs', url: 'https://example.com' }],
};

describe('LessonModel', () => {
  it('accepts a valid lesson', async () => {
    expect(await getInvalidFields(new LessonModel(validLesson))).toEqual([]);
  });

  it.each(['userId', 'topicId', 'title', 'overview', 'example'])(
    'rejects a lesson without %s',
    async (field) => {
      const lesson = new LessonModel({ ...validLesson, [field]: undefined });

      expect(await getInvalidFields(lesson)).toEqual([field]);
    },
  );

  it('rejects a source without a link', async () => {
    const lesson = new LessonModel({ ...validLesson, sources: [{ title: 'Docker docs' }] });

    expect(await getInvalidFields(lesson)).toContain('sources.0.url');
  });
});
