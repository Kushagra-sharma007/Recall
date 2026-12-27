import { NotFoundError } from '../../common/errors/http-errors';
import { FakeBrainDumpRepository } from '../../testing/fake-brain-dump-repository';
import { FakeLessonRepository } from '../../testing/fake-lesson-repository';
import { FakeTransactionRunner } from '../../testing/fake-transaction-runner';
import { BrainDumpService } from './brain-dump.service';

const LEARNER_ID = 'learner-1';
const LESSON_ID = 'lesson-1';
const NEW_CONTENT = 'GenAI creates new content';
const NEXT_WORD = 'LLMs predict the next word';
const TRAINING = 'Training and inference are different';
const BRAIN_DUMP = { text: 'it makes new content, word by word', dontRemember: false };

/** A learner with one lesson, and an AI that finds the first two of its three key points. */
async function setUpLesson() {
  const lessonRepository = new FakeLessonRepository();
  const brainDumpRepository = new FakeBrainDumpRepository();
  await lessonRepository.create({
    userId: LEARNER_ID,
    topicId: 'topic-1',
    title: 'What is Generative AI',
    overview: '',
    keyPoints: [NEW_CONTENT, NEXT_WORD, TRAINING],
    example: '',
    commonMistakes: [],
    sources: [],
  });
  const generateJson = jest.fn(() => Promise.resolve({ coveredNumbers: [1, 2] }));
  const brainDumpService = new BrainDumpService({
    lessonRepository,
    brainDumpRepository,
    llmProvider: { generateJson },
    transactionRunner: new FakeTransactionRunner(),
  });
  return { brainDumpService, lessonRepository, brainDumpRepository, generateJson };
}

describe('BrainDumpService.submitBrainDump', () => {
  it('returns the score and which key points were covered', async () => {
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
        { keyPoint: NEW_CONTENT, covered: true },
        { keyPoint: NEXT_WORD, covered: true },
        { keyPoint: TRAINING, covered: false },
      ],
    });
  });

  it('saves the brain dump with its lesson', async () => {
    const { brainDumpService, lessonRepository, brainDumpRepository } = await setUpLesson();

    await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP);

    expect(brainDumpRepository.brainDumps).toMatchObject([
      { userId: LEARNER_ID, topicId: 'topic-1', lessonId: LESSON_ID, scorePercent: 67 },
    ]);
    expect(lessonRepository.lessons[0]?.brainDumpId).toBe('brain-dump-1');
  });

  it('misses every key point without asking the AI when nothing is remembered', async () => {
    const { brainDumpService, generateJson } = await setUpLesson();

    const result = await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, {
      text: 'ignored',
      dontRemember: true,
    });

    expect(result).toMatchObject({ text: '', covered: 0, total: 3, scorePercent: 0 });
    expect(generateJson).not.toHaveBeenCalled();
  });

  it('keeps the first brain dump of a lesson', async () => {
    const { brainDumpService, generateJson } = await setUpLesson();
    const first = await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP);

    const second = await brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, {
      text: 'another try',
      dontRemember: false,
    });

    expect(second).toEqual(first);
    expect(generateJson).toHaveBeenCalledTimes(1);
  });

  it('keeps one brain dump when it is sent twice at once', async () => {
    const { brainDumpService, brainDumpRepository } = await setUpLesson();

    const [first, second] = await Promise.all([
      brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, BRAIN_DUMP),
      brainDumpService.submitBrainDump(LEARNER_ID, LESSON_ID, { text: '', dontRemember: true }),
    ]);

    expect(second).toEqual(first);
    expect(brainDumpRepository.brainDumps).toHaveLength(1);
  });

  it('does not accept a brain dump for the lesson of another learner', async () => {
    const { brainDumpService } = await setUpLesson();

    await expect(
      brainDumpService.submitBrainDump('learner-2', LESSON_ID, BRAIN_DUMP),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
