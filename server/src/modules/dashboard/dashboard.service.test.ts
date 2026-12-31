import { GRADE } from '../../common/constants/grading';
import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { addDays, getCalendarDate } from '../../common/utils/calendar-date';
import { MemoryCalculator } from '../../core/memory/memory-calculator';
import { PlanSizer } from '../../core/planning/plan-sizer';
import { FixedIntervalStrategy } from '../../core/scheduling/fixed-interval-strategy';
import { buildMcq } from '../../testing/build-question';
import { FakeActivityLogRepository } from '../../testing/fake-activity-log-repository';
import { FakePlanDayRepository } from '../../testing/fake-plan-day-repository';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { DashboardService } from './dashboard.service';

/** The first user FakeUserRepository creates. */
const LEARNER_ID = '1';
const TOPIC_ID = 'topic-1';
const TODAY = getCalendarDate(new Date(), DEFAULT_SETTINGS.timeZone);
const YESTERDAY = addDays(TODAY, -1);

/** A learner with one plan that has to be done by tomorrow. */
async function setUpLearner() {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    planDayRepository: new FakePlanDayRepository(),
    questionRepository: new FakeQuestionRepository(),
    activityLogRepository: new FakeActivityLogRepository(),
  };
  await repositories.userRepository.create({ name: 'Rahul' });
  await repositories.topicRepository.create({
    userId: LEARNER_ID,
    title: 'Generative AI',
    minutesPerDay: 10,
    targetDate: addDays(TODAY, 1),
  });
  const dashboardService = new DashboardService({
    ...repositories,
    memoryCalculator: new MemoryCalculator(new FixedIntervalStrategy()),
    planSizer: new PlanSizer(),
  });
  return { ...repositories, dashboardService };
}

describe('DashboardService', () => {
  it('gives a new learner an empty dashboard', async () => {
    const { dashboardService, userRepository } = await setUpLearner();
    await userRepository.create({ name: 'Asha' });

    await expect(dashboardService.getDashboard('2')).resolves.toEqual({
      name: 'Asha',
      today: TODAY,
      streak: 0,
      activity: [],
      topics: [],
      starredCount: 0,
      starredQuestions: [],
    });
  });

  it('shows the memory, the due questions and the progress of every topic', async () => {
    const { dashboardService, questionRepository, planDayRepository } = await setUpLearner();
    const reviewedToday = { reviewStep: 1, lastReviewDate: TODAY };
    await questionRepository.createMany([
      buildMcq({ ...reviewedToday, lastGrade: GRADE.CORRECT, nextReviewDate: addDays(TODAY, 3) }),
      buildMcq({ ...reviewedToday, lastGrade: GRADE.WRONG, nextReviewDate: TODAY }),
    ]);
    const day = { topicId: TOPIC_ID, subtopics: [{ title: 'Tokens', minutes: 10 }] };
    const { COMPLETED, AVAILABLE, LOCKED } = PLAN_DAY_STATUS;
    await planDayRepository.createMany(
      [COMPLETED, AVAILABLE, LOCKED, LOCKED].map((status, index) => ({
        ...day,
        status,
        dayNumber: index + 1,
        estimatedMinutes: 10,
      })),
    );

    const { topics } = await dashboardService.getDashboard(LEARNER_ID);

    expect(topics).toMatchObject([
      {
        title: 'Generative AI',
        completedDays: 1,
        totalDays: 4,
        memoryPercent: 50,
        dueCount: 1,
        minutesPerDayNeeded: 20,
      },
    ]);
  });

  it('gives no memory for a topic without questions', async () => {
    const { dashboardService } = await setUpLearner();

    const { topics } = await dashboardService.getDashboard(LEARNER_ID);

    expect(topics[0]?.memoryPercent).toBeUndefined();
  });

  it('counts the starred questions and gives the first three to review', async () => {
    const { dashboardService, questionRepository } = await setUpLearner();
    await questionRepository.createMany(
      [4, 3, 2, 1].map((days) =>
        buildMcq({ isStarred: true, nextReviewDate: addDays(TODAY, days) }),
      ),
    );

    const { starredCount, starredQuestions } = await dashboardService.getDashboard(LEARNER_ID);

    expect(starredCount).toBe(4);
    expect(starredQuestions.map(({ questionId }) => questionId)).toEqual([
      'question-4',
      'question-3',
      'question-2',
    ]);
  });

  it('adds reviews and lessons of a day and leaves out what is older than a year', async () => {
    const { dashboardService, activityLogRepository } = await setUpLearner();
    const activity = { userId: LEARNER_ID, reviewsDone: 6, lessonsDone: 1 };
    await activityLogRepository.addToDay({ ...activity, date: addDays(TODAY, -365) });
    await activityLogRepository.addToDay({ ...activity, date: YESTERDAY });

    const dashboard = await dashboardService.getDashboard(LEARNER_ID);

    expect(dashboard.activity).toEqual([{ date: YESTERDAY, count: 7 }]);
  });

  it.each([
    ['keeps the streak when the learner studied yesterday', YESTERDAY, 5],
    ['shows no streak after a missed day', addDays(TODAY, -2), 0],
  ])('%s', async (_case, lastActiveDate, streak) => {
    const { dashboardService, userRepository } = await setUpLearner();
    await userRepository.saveStreak(LEARNER_ID, { days: 5, lastActiveDate });

    await expect(dashboardService.getDashboard(LEARNER_ID)).resolves.toMatchObject({ streak });
  });
});
