import { QUESTION_TYPE } from '../../common/constants/questions';
import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { NotFoundError } from '../../common/errors/http-errors';
import { createReviewScheduler } from '../../testing/create-review-scheduler';
import { FakeActivityLogRepository } from '../../testing/fake-activity-log-repository';
import { FakeBrainDumpRepository } from '../../testing/fake-brain-dump-repository';
import { FakeLessonRepository } from '../../testing/fake-lesson-repository';
import { FakePlanDayRepository } from '../../testing/fake-plan-day-repository';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeTransactionRunner } from '../../testing/fake-transaction-runner';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { BrainDumpService } from './brain-dump.service';

/** The first user FakeUserRepository creates. */
const LEARNER_ID = '1';
const TOPIC_ID = 'topic-1';
const LESSON_ID = 'lesson-1';
const NEW_CONTENT = 'GenAI creates new content';
const NEXT_WORD = 'LLMs predict the next word';
const TRAINING = 'Training and inference are different';
const BRAIN_DUMP = { text: 'it makes new content, word by word', dontRemember: false };
const QUESTION = {
  type: QUESTION_TYPE.SHORT_ANSWER,
  text: 'What does it create?',
  modelAnswer: 'New text and images',
  answerPoints: ['Text', 'Images'],
  explanation: 'It creates new content.',
};

/** Finds the first two of three key points and writes three questions. */
function answerLikeAi(prompt: string): Promise<unknown> {
  return Promise.resolve(
    prompt.includes('<learner_text>')
      ? { coveredNumbers: [1, 2] }
      : { questions: [QUESTION, QUESTION, QUESTION] },
  );
}

/** A learner who has opened the lesson of day 1 of a plan with two days. */
async function setUpLesson() {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    planDayRepository: new FakePlanDayRepository(),
    lessonRepository: new FakeLessonRepository(),
    brainDumpRepository: new FakeBrainDumpRepository(),
    questionRepository: new FakeQuestionRepository(),
    activityLogRepository: new FakeActivityLogRepository(),
  };
  await repositories.userRepository.create({});
  await repositories.topicRepository.create({ userId: LEARNER_ID });
  const day = { topicId: TOPIC_ID, subtopics: [], estimatedMinutes: 15 };
  await repositories.planDayRepository.createMany([
    { ...day, dayNumber: 1, status: PLAN_DAY_STATUS.AVAILABLE, lessonId: LESSON_ID },
    { ...day, dayNumber: 2, status: PLAN_DAY_STATUS.LOCKED },
  ]);
  await repositories.lessonRepository.create({
    userId: LEARNER_ID,
    topicId: TOPIC_ID,
    title: 'What is Generative AI',
    overview: '',
    keyPoints: [NEW_CONTENT, NEXT_WORD, TRAINING],
    example: '',
    commonMistakes: [],
    sources: [],
  });
  const generateJson = jest.fn(answerLikeAi);
  const brainDumpService = new BrainDumpService({
    ...repositories,
    llmProvider: { generateJson },
    reviewScheduler: createReviewScheduler(),
    transactionRunner: new FakeTransactionRunner(),
  });
  return { ...repositories, brainDumpService, generateJson };
}

describe('BrainDumpService.submitBrainDump', () => {
  beforeEach(() => {
    // Already Dec 27 for a learner in India.
    jest.useFakeTimers({ now: new Date('2026-12-26T20:00:00Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns the score and when every key point comes back', async () => {
    const { brainDumpService } = await setUpLesson();

    await expect(
      brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP),
    ).resolves.toEqual({
      text: BRAIN_DUMP.text,
      covered: 2,
      total: 3,
      scorePercent: 67,
      isApproximate: false,
      checklist: [
        { keyPoint: NEW_CONTENT, covered: true, reviewDate: '2026-12-30' },
        { keyPoint: NEXT_WORD, covered: true, reviewDate: '2026-12-30' },
        { keyPoint: TRAINING, covered: false, reviewDate: '2026-12-28' },
      ],
      questionsCreated: 3,
    });
  });

  it('saves the brain dump with its lesson', async () => {
    const { brainDumpService, lessonRepository, brainDumpRepository } = await setUpLesson();

    await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP);

    expect(brainDumpRepository.brainDumps).toMatchObject([
      { userId: LEARNER_ID, topicId: TOPIC_ID, lessonId: LESSON_ID, scorePercent: 67 },
    ]);
    expect(lessonRepository.lessons[0]?.brainDumpId).toBe('brain-dump-1');
  });

  it('completes the day and opens the next one tomorrow', async () => {
    const { brainDumpService, planDayRepository } = await setUpLesson();

    await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP);

    expect(planDayRepository.days).toMatchObject([
      { dayNumber: 1, status: PLAN_DAY_STATUS.COMPLETED },
      { dayNumber: 2, unlockDate: '2026-12-28' },
    ]);
  });

  it('counts the lesson once for the activity and the streak', async () => {
    const { brainDumpService, activityLogRepository, userRepository } = await setUpLesson();

    await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP);
    await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP);

    expect(activityLogRepository.logs).toMatchObject([
      { userId: LEARNER_ID, date: '2026-12-27', reviewsDone: 0, lessonsDone: 1 },
    ]);
    expect(userRepository.users[0]).toMatchObject({ streak: 1, lastActiveDate: '2026-12-27' });
  });

  it('misses every key point without checking the text when nothing is remembered', async () => {
    const { brainDumpService, generateJson } = await setUpLesson();

    const result = await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, {
      text: 'ignored',
      dontRemember: true,
    });

    expect(result).toMatchObject({ text: '', covered: 0, total: 3, scorePercent: 0 });
    // The one call writes the questions.
    expect(generateJson).toHaveBeenCalledTimes(1);
  });

  it('keeps the first brain dump of a lesson', async () => {
    const { brainDumpService, questionRepository } = await setUpLesson();
    const first = await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP);

    const second = await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, {
      text: 'another try',
      dontRemember: false,
    });

    expect(second).toEqual(first);
    expect(questionRepository.questions).toHaveLength(3);
  });

  it('keeps one brain dump when it is sent twice at once', async () => {
    const { brainDumpService, brainDumpRepository, questionRepository } = await setUpLesson();

    const [first, second] = await Promise.all([
      brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP),
      brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, { text: '', dontRemember: true }),
    ]);

    expect(second).toEqual(first);
    expect(brainDumpRepository.brainDumps).toHaveLength(1);
    expect(questionRepository.questions).toHaveLength(3);
  });

  it('does not accept a brain dump for the lesson of another learner', async () => {
    const { brainDumpService } = await setUpLesson();

    await expect(
      brainDumpService.submitBrainDump('learner-2', LESSON_ID, BRAIN_DUMP),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
