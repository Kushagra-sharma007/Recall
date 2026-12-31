import { GRADE, type Grade } from '../../common/constants/grading';
import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { MemoryCalculator } from '../../core/memory/memory-calculator';
import { FixedIntervalStrategy } from '../../core/scheduling/fixed-interval-strategy';
import { SessionPlanner } from '../../core/session/session-planner';
import type { NotificationMessage } from '../../infrastructure/notifier/notifier';
import { buildMcq } from '../../testing/build-question';
import { FakeActivityLogRepository } from '../../testing/fake-activity-log-repository';
import { FakeAttemptRepository } from '../../testing/fake-attempt-repository';
import { FakePlanDayRepository } from '../../testing/fake-plan-day-repository';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { SessionService } from '../sessions/session.service';
import type { UserSettings } from '../users/user.repository';
import { NotificationService } from './notification.service';

const SUNDAY_9_AM = new Date('2026-12-27T09:00:00Z');
const REMINDER_ONLY = { reminderEnabled: true };
const REPORT_ONLY = { weeklyReportEnabled: true };

/** A learner "Asha <3" with one topic, whose first day is open. */
async function setUpLearner(settings: Partial<UserSettings>) {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    planDayRepository: new FakePlanDayRepository(),
    questionRepository: new FakeQuestionRepository(),
    attemptRepository: new FakeAttemptRepository(),
    activityLogRepository: new FakeActivityLogRepository(),
  };
  const messages: NotificationMessage[] = [];
  const notifier = {
    checkConnection: jest.fn(() => Promise.resolve()),
    send: jest.fn((message: NotificationMessage) => {
      messages.push(message);
      return Promise.resolve();
    }),
  };
  const user = await repositories.userRepository.create({
    name: 'Asha <3',
    email: 'asha@test.com',
    settings: { ...DEFAULT_SETTINGS, timeZone: 'UTC', ...settings },
  });
  await repositories.topicRepository.create({ userId: user.id, title: 'Generative AI' });
  const memoryCalculator = new MemoryCalculator(new FixedIntervalStrategy());
  const dependencies = { ...repositories, memoryCalculator };
  const notificationService = new NotificationService({
    ...dependencies,
    notifier,
    sessionService: new SessionService({ ...dependencies, sessionPlanner: new SessionPlanner() }),
    appUrl: 'https://recall.example.com',
  });
  return { ...repositories, user, notifier, messages, notificationService };
}

async function addAttempts(attemptRepository: FakeAttemptRepository, grades: [string, Grade][]) {
  for (const [questionId, grade] of grades) {
    await attemptRepository.create({
      userId: '1',
      topicId: 'topic-1',
      questionId,
      grade,
      matchPercent: 0,
      nextReviewDate: '2026-12-28',
    });
  }
}

describe('NotificationService.sendDueEmails', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: SUNDAY_9_AM });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('sends one reminder with the size of the session, however often it runs', async () => {
    const { notificationService, questionRepository, messages } = await setUpLearner(REMINDER_ONLY);
    await questionRepository.createMany([buildMcq(), buildMcq()]);

    await notificationService.sendDueEmails(SUNDAY_9_AM);
    await notificationService.sendDueEmails(SUNDAY_9_AM);

    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatchObject({
      to: 'asha@test.com',
      subject: 'Your 1 minute on Recall today',
    });
    expect(messages[0]?.text).toContain('2 reviews, about 1 minute.');
    expect(messages[0]?.html).toContain('Hi Asha &lt;3,');
  });

  it('names the new lesson that is open', async () => {
    const { notificationService, planDayRepository, messages } = await setUpLearner(REMINDER_ONLY);
    await planDayRepository.createMany([
      {
        topicId: 'topic-1',
        dayNumber: 1,
        subtopics: [{ title: 'What is it', minutes: 15 }],
        estimatedMinutes: 15,
        status: PLAN_DAY_STATUS.AVAILABLE,
      },
    ]);

    await notificationService.sendDueEmails(SUNDAY_9_AM);

    expect(messages[0]?.text).toContain('A new lesson in “Generative AI”, about 8 minutes.');
  });

  it('sends no reminder when nothing is due', async () => {
    const { notificationService, messages } = await setUpLearner(REMINDER_ONLY);

    await notificationService.sendDueEmails(SUNDAY_9_AM);

    expect(messages).toEqual([]);
  });

  it('keeps the reminder for the next run while the email server is down', async () => {
    const { notificationService, questionRepository, notifier, messages } =
      await setUpLearner(REMINDER_ONLY);
    await questionRepository.createMany([buildMcq()]);
    const error = new ExternalServiceError('Email', 'connection refused');
    notifier.checkConnection.mockRejectedValueOnce(error);

    await expect(notificationService.sendDueEmails(SUNDAY_9_AM)).rejects.toBe(error);
    await notificationService.sendDueEmails(SUNDAY_9_AM);

    expect(messages).toHaveLength(1);
  });

  it('still sends the emails of the others when one fails', async () => {
    const { notificationService, userRepository, notifier, messages } =
      await setUpLearner(REPORT_ONLY);
    jest.spyOn(console, 'error').mockReturnValue(undefined);
    const settings = { ...DEFAULT_SETTINGS, timeZone: 'UTC', ...REPORT_ONLY };
    await userRepository.create({ email: 'second@test.com', settings });
    notifier.send.mockRejectedValueOnce(new Error('mailbox full'));

    await notificationService.sendDueEmails(SUNDAY_9_AM);

    expect(messages).toMatchObject([{ to: 'second@test.com' }]);
  });

  it('sums up the week in the weekly report', async () => {
    const learner = await setUpLearner(REPORT_ONLY);
    const { activityLogRepository, questionRepository, attemptRepository } = learner;
    await questionRepository.createMany([buildMcq({ text: 'What is a token?' }), buildMcq()]);
    await activityLogRepository.addToDay({
      userId: '1',
      date: '2026-12-26',
      reviewsDone: 4,
      lessonsDone: 1,
    });
    jest.setSystemTime(new Date('2026-12-26T10:00:00Z'));
    await addAttempts(attemptRepository, [
      ['question-1', GRADE.WRONG],
      ['question-2', GRADE.CORRECT],
      ['deleted-question', GRADE.WRONG],
      ['deleted-question', GRADE.WRONG],
    ]);
    await learner.userRepository.saveStreak('1', { days: 3, lastActiveDate: '2026-12-26' });

    await learner.notificationService.sendDueEmails(SUNDAY_9_AM);

    const text = learner.messages[0]?.text;
    expect(text).toContain('You studied on 1 day. Your streak is 3 days.');
    expect(text).toContain('Questions reviewed: 4, 25% correct.');
    expect(text).toContain('Lessons completed: 1.');
    expect(text).toContain('Strongest topic: Generative AI');
    expect(text).not.toContain('Weakest topic');
    expect(text).toContain('Most missed question: What is a token?');
  });

  it('leaves out what was done before the week and on the Sunday itself', async () => {
    const { notificationService, activityLogRepository, attemptRepository, messages } =
      await setUpLearner(REPORT_ONLY);
    for (const date of ['2026-12-19', '2026-12-27']) {
      await activityLogRepository.addToDay({ userId: '1', date, reviewsDone: 1, lessonsDone: 0 });
      jest.setSystemTime(new Date(`${date}T08:00:00Z`));
      await addAttempts(attemptRepository, [['question-1', GRADE.CORRECT]]);
    }

    await notificationService.sendDueEmails(SUNDAY_9_AM);

    expect(messages[0]?.text).toContain('You did not study last week.');
  });
});
