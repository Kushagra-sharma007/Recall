import { LESSON_TIME_LIMIT_MS } from '../../common/constants/ai';
import { ERROR_CODE } from '../../common/constants/error-codes';
import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { ExternalServiceError, NotFoundError } from '../../common/errors/http-errors';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import { FakeBrainDumpRepository } from '../../testing/fake-brain-dump-repository';
import { FakeLessonRepository } from '../../testing/fake-lesson-repository';
import { FakeLinkContentRepository } from '../../testing/fake-link-content-repository';
import { FakePlanDayRepository } from '../../testing/fake-plan-day-repository';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeTransactionRunner } from '../../testing/fake-transaction-runner';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { NoSourcesFoundError } from '../topic-ai/no-sources-found-error';
import { LessonService } from './lesson.service';

/** The first user FakeUserRepository creates. */
const LEARNER_ID = '1';
const DAY_1 = { topicId: 'topic-1', dayNumber: 1 };
const DAY_2 = { topicId: 'topic-1', dayNumber: 2 };

const SOURCE: SearchResult = {
  title: 'Generative AI',
  url: 'https://example.com/genai',
  content: 'Generative AI creates new content.',
};

const GENERATED_LESSON = {
  overview: 'AI that creates new text, images or code.',
  keyPoints: [
    'GenAI creates new content',
    'LLMs predict the next word',
    'Training and inference differ',
  ],
  example: 'Phone autocomplete, at a much larger scale.',
  commonMistakes: ['AI understands like humans'],
};

const LESSON = {
  lessonId: 'lesson-1',
  title: 'What is Generative AI',
  ...GENERATED_LESSON,
  sources: [{ title: SOURCE.title, url: SOURCE.url }],
};

/** A learner with the plan "Generative AI": day 1 is open and day 2 is locked. */
async function setUpPlan() {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    planDayRepository: new FakePlanDayRepository(),
    linkContentRepository: new FakeLinkContentRepository(),
    lessonRepository: new FakeLessonRepository(),
    brainDumpRepository: new FakeBrainDumpRepository(),
    questionRepository: new FakeQuestionRepository(),
  };
  await repositories.userRepository.create({});
  await repositories.topicRepository.create({ userId: LEARNER_ID, title: 'Generative AI' });
  await repositories.planDayRepository.createMany([
    {
      ...DAY_1,
      subtopics: [{ title: 'What is Generative AI', minutes: 15 }],
      estimatedMinutes: 15,
      status: PLAN_DAY_STATUS.AVAILABLE,
    },
    {
      ...DAY_2,
      subtopics: [{ title: 'How LLMs work', minutes: 20 }],
      estimatedMinutes: 20,
      status: PLAN_DAY_STATUS.LOCKED,
    },
  ]);
  const search = jest.fn(() => Promise.resolve([SOURCE]));
  const generateJson = jest.fn((): Promise<unknown> => Promise.resolve(GENERATED_LESSON));
  const lessonService = new LessonService({
    ...repositories,
    searchProvider: { name: 'Fake search', search },
    llmProvider: { generateJson },
    transactionRunner: new FakeTransactionRunner(),
  });
  return { ...repositories, lessonService, search, generateJson };
}

describe('LessonService.openLesson', () => {
  it('writes and saves the lesson when the day is opened for the first time', async () => {
    const { lessonService, lessonRepository, planDayRepository } = await setUpPlan();

    await expect(lessonService.openLesson(LEARNER_ID, DAY_1)).resolves.toEqual(LESSON);

    expect(lessonRepository.lessons).toMatchObject([{ userId: LEARNER_ID, topicId: 'topic-1' }]);
    expect(planDayRepository.days[0]?.lessonId).toBe('lesson-1');
  });

  it('returns the saved lesson the next time, without asking the AI again', async () => {
    const { lessonService, generateJson } = await setUpPlan();
    await lessonService.openLesson(LEARNER_ID, DAY_1);

    await expect(lessonService.openLesson(LEARNER_ID, DAY_1)).resolves.toEqual(LESSON);

    expect(generateJson).toHaveBeenCalledTimes(1);
  });

  it('returns what the learner remembered together with the saved lesson', async () => {
    const { lessonService, lessonRepository, brainDumpRepository } = await setUpPlan();
    await lessonService.openLesson(LEARNER_ID, DAY_1);
    const { id } = await brainDumpRepository.create({
      userId: LEARNER_ID,
      topicId: 'topic-1',
      lessonId: 'lesson-1',
      text: 'it creates content',
      checklist: [{ keyPoint: 'GenAI creates new content', covered: true }],
      scorePercent: 100,
      isApproximate: false,
    });
    await lessonRepository.setBrainDump('lesson-1', id);

    const lesson = await lessonService.openLesson(LEARNER_ID, DAY_1);

    expect(lesson.brainDump).toMatchObject({ text: 'it creates content', covered: 1, total: 1 });
  });

  it('keeps one lesson when the same day is opened twice at once', async () => {
    const { lessonService, lessonRepository } = await setUpPlan();

    const lessons = await Promise.all([
      lessonService.openLesson(LEARNER_ID, DAY_1),
      lessonService.openLesson(LEARNER_ID, DAY_1),
    ]);

    expect(lessons).toEqual([LESSON, LESSON]);
    expect(lessonRepository.lessons).toHaveLength(1);
  });

  it('does not open a locked day', async () => {
    const { lessonService, generateJson } = await setUpPlan();

    await expect(lessonService.openLesson(LEARNER_ID, DAY_2)).rejects.toMatchObject({
      code: ERROR_CODE.DAY_LOCKED,
    });

    expect(generateJson).not.toHaveBeenCalled();
  });

  it('opens a locked day on its unlock date', async () => {
    const { lessonService, planDayRepository } = await setUpPlan();
    await planDayRepository.setUnlockDate(DAY_2.topicId, DAY_2.dayNumber, '2026-12-01');

    await expect(lessonService.openLesson(LEARNER_ID, DAY_2)).resolves.toMatchObject({
      title: 'How LLMs work',
    });
  });

  it('tells the AI what the earlier days taught and what comes later', async () => {
    const { lessonService, planDayRepository, generateJson } = await setUpPlan();
    await planDayRepository.setUnlockDate(DAY_2.topicId, DAY_2.dayNumber, '2026-12-01');

    await lessonService.openLesson(LEARNER_ID, DAY_1);
    await lessonService.openLesson(LEARNER_ID, DAY_2);

    expect(generateJson).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('<later_parts>\nHow LLMs work\n</later_parts>'),
    );
    expect(generateJson).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('<learned_facts>\nGenAI creates new content'),
    );
  });

  it.each([
    ['a day that does not exist', LEARNER_ID, { ...DAY_1, dayNumber: 9 }],
    ['the topic of another learner', 'learner-2', DAY_1],
  ])('does not open %s', async (_case, userId, request) => {
    const { lessonService } = await setUpPlan();

    await expect(lessonService.openLesson(userId, request)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('LessonService.openLesson when the lesson cannot be written', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('leaves out the sources the learner cannot open', async () => {
    const { lessonService, search } = await setUpPlan();
    search.mockResolvedValue([{ ...SOURCE, url: 'javascript:alert(1)' }, SOURCE]);

    const lesson = await lessonService.openLesson(LEARNER_ID, DAY_1);

    expect(lesson.sources).toEqual(LESSON.sources);
  });

  it('saves nothing when no sources are found', async () => {
    const { lessonService, lessonRepository, search } = await setUpPlan();
    search.mockResolvedValue([]);

    await expect(lessonService.openLesson(LEARNER_ID, DAY_1)).rejects.toBeInstanceOf(
      NoSourcesFoundError,
    );

    expect(lessonRepository.lessons).toEqual([]);
  });

  it('asks the AI again when it refuses a topic that was accepted before', async () => {
    const { lessonService, generateJson } = await setUpPlan();
    generateJson.mockResolvedValueOnce({ isLearningTopic: false });

    await expect(lessonService.openLesson(LEARNER_ID, DAY_1)).resolves.toMatchObject({
      lessonId: 'lesson-1',
    });
  });

  it('stops waiting when the lesson takes longer than the time limit', async () => {
    jest.useFakeTimers();
    const { lessonService, generateJson } = await setUpPlan();
    generateJson.mockReturnValue(new Promise(() => undefined));
    const check = expect(lessonService.openLesson(LEARNER_ID, DAY_1)).rejects.toThrow(
      ExternalServiceError,
    );

    await jest.advanceTimersByTimeAsync(LESSON_TIME_LIMIT_MS);

    await check;
  });
});
