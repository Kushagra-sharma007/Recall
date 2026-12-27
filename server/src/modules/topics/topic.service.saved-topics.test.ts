import { PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { NotFoundError } from '../../common/errors/http-errors';
import { createTopicServiceWithFakes } from '../../testing/create-topic-service';
import type { BrainDumpRecord } from '../brain-dumps/brain-dump.model';
import type { LessonRecord } from '../lessons/lesson.model';
import type { PlanDayRecord } from './plan-day.model';

const WHAT_IS_IT = { title: 'What is Generative AI', minutes: 15 };
const LEARNER_ID = 'learner-1';
const OTHER_LEARNER_ID = 'learner-2';

/** Two topics of one learner: a plan with its first day completed, then a single lesson. */
async function setUpSavedTopics() {
  const { topicService, topicRepository, ...repositories } = createTopicServiceWithFakes();
  const { planDayRepository, lessonRepository, brainDumpRepository } = repositories;
  const { COMPLETED, AVAILABLE } = PLAN_DAY_STATUS;
  await topicRepository.create({
    userId: LEARNER_ID,
    title: 'Generative AI',
    targetDate: '2026-12-31',
  });
  await topicRepository.create({
    userId: LEARNER_ID,
    title: 'Binary search',
    mode: TOPIC_MODE.SINGLE_LESSON,
  });
  await planDayRepository.createMany([
    buildDay({ topicId: 'topic-1', dayNumber: 1, status: COMPLETED }),
    buildDay({ topicId: 'topic-1', dayNumber: 2, status: AVAILABLE }),
    buildDay({ topicId: 'topic-2', dayNumber: 1, status: AVAILABLE }),
  ]);
  await lessonRepository.create(buildLesson('topic-1'));
  await lessonRepository.create(buildLesson('topic-2'));
  await brainDumpRepository.create(buildBrainDump('topic-1'));
  await brainDumpRepository.create(buildBrainDump('topic-2'));
  return { topicService, planDayRepository, lessonRepository, brainDumpRepository };
}

function buildDay(day: Pick<PlanDayRecord, 'topicId' | 'dayNumber' | 'status'>): PlanDayRecord {
  return { ...day, subtopics: [WHAT_IS_IT], estimatedMinutes: 15 };
}

function buildLesson(topicId: string): LessonRecord {
  return {
    userId: LEARNER_ID,
    topicId,
    title: '',
    overview: '',
    keyPoints: [],
    example: '',
    commonMistakes: [],
    sources: [],
  };
}

function buildBrainDump(topicId: string): BrainDumpRecord {
  return {
    userId: LEARNER_ID,
    topicId,
    lessonId: '',
    text: '',
    checklist: [],
    scorePercent: 0,
    isApproximate: false,
  };
}

describe('TopicService.getTopics', () => {
  it('returns every topic of the learner with its own progress', async () => {
    const { topicService } = await setUpSavedTopics();

    await expect(topicService.getTopics(LEARNER_ID)).resolves.toEqual([
      {
        topicId: 'topic-2',
        title: 'Binary search',
        mode: TOPIC_MODE.SINGLE_LESSON,
        completedDays: 0,
        totalDays: 1,
      },
      {
        topicId: 'topic-1',
        title: 'Generative AI',
        mode: TOPIC_MODE.PLAN,
        targetDate: '2026-12-31',
        completedDays: 1,
        totalDays: 2,
      },
    ]);
  });

  it('returns an empty list for a learner without topics', async () => {
    const { topicService } = await setUpSavedTopics();

    await expect(topicService.getTopics(OTHER_LEARNER_ID)).resolves.toEqual([]);
  });
});

describe('TopicService.getTopic', () => {
  it('returns the topic with its days', async () => {
    const { topicService } = await setUpSavedTopics();

    const topic = await topicService.getTopic(LEARNER_ID, 'topic-1');

    expect(topic).toMatchObject({ title: 'Generative AI', completedDays: 1, totalDays: 2 });
    expect(topic.days).toEqual([
      { dayNumber: 1, status: PLAN_DAY_STATUS.COMPLETED, minutes: 15, subtopics: [WHAT_IS_IT] },
      { dayNumber: 2, status: PLAN_DAY_STATUS.AVAILABLE, minutes: 15, subtopics: [WHAT_IS_IT] },
    ]);
  });

  it('does not show the topic of another learner', async () => {
    const { topicService } = await setUpSavedTopics();

    await expect(topicService.getTopic(OTHER_LEARNER_ID, 'topic-1')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe('TopicService.deleteTopic', () => {
  it('deletes the topic with everything that belongs to it, and nothing else', async () => {
    const { topicService, planDayRepository, lessonRepository, brainDumpRepository } =
      await setUpSavedTopics();

    await topicService.deleteTopic(LEARNER_ID, 'topic-1');

    await expect(topicService.getTopics(LEARNER_ID)).resolves.toMatchObject([
      { topicId: 'topic-2' },
    ]);
    expect(planDayRepository.days).toMatchObject([{ topicId: 'topic-2' }]);
    expect(lessonRepository.lessons).toMatchObject([{ topicId: 'topic-2' }]);
    expect(brainDumpRepository.brainDumps).toMatchObject([{ topicId: 'topic-2' }]);
  });

  it('does not delete the topic of another learner', async () => {
    const { topicService, planDayRepository } = await setUpSavedTopics();

    await expect(topicService.deleteTopic(OTHER_LEARNER_ID, 'topic-1')).rejects.toBeInstanceOf(
      NotFoundError,
    );

    expect(planDayRepository.days).toHaveLength(3);
  });
});
