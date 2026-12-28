import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';
import { BcryptPasswordHasher } from '../../infrastructure/security/bcrypt-password-hasher';
import { ActivityLogModel } from '../../modules/activity/activity-log.model';
import { ActivityLogRepository } from '../../modules/activity/activity-log.repository';
import { BrainDumpModel } from '../../modules/brain-dumps/brain-dump.model';
import { LessonModel } from '../../modules/lessons/lesson.model';
import { QuestionModel } from '../../modules/questions/question.model';
import { AttemptModel } from '../../modules/reviews/attempt.model';
import { LinkContentModel } from '../../modules/topics/link-content.model';
import { PlanDayModel } from '../../modules/topics/plan-day.model';
import { TopicAnalysisModel } from '../../modules/topics/topic-analysis.model';
import { TopicModel } from '../../modules/topics/topic.model';
import { UserModel } from '../../modules/users/user.model';

/** A public test account. It never holds real data, because every seed run replaces it. */
export const DEMO_ACCOUNT = { name: 'Asha', email: 'demo@example.com', password: 'RecallDemo1' };

/** Deletes everything the demo account of an earlier run has. Other accounts are never touched. */
async function deleteDemoData(userId: string): Promise<void> {
  const topics = await TopicModel.find({ userId });
  const topicId = { $in: topics.map((topic) => topic.id) };
  await PlanDayModel.deleteMany({ topicId });
  await LinkContentModel.deleteMany({ topicId });
  await LessonModel.deleteMany({ userId });
  await BrainDumpModel.deleteMany({ userId });
  await QuestionModel.deleteMany({ userId });
  await AttemptModel.deleteMany({ userId });
  await ActivityLogModel.deleteMany({ userId });
  await TopicAnalysisModel.deleteMany({ userId });
  await TopicModel.deleteMany({ userId });
}

/**
 * Creates the account with its streak and its activity, and gives the id. An account of an earlier
 * run keeps its id, so a browser that is logged in stays logged in.
 */
export async function replaceDemoUser(reviewsPerDay: string, today: CalendarDate): Promise<string> {
  const { name, email, password } = DEMO_ACCOUNT;
  const passwordHash = await new BcryptPasswordHasher().hash(password);
  const oldUser = await UserModel.findOne({ email });
  if (oldUser !== null) {
    await deleteDemoData(oldUser.id);
    await oldUser.deleteOne();
  }
  const { id } = await UserModel.create({
    _id: oldUser?._id,
    name,
    email,
    passwordHash,
    isSetupComplete: true,
    settings: { ...DEFAULT_SETTINGS },
    streak: reviewsPerDay.indexOf('0'),
    lastActiveDate: addDays(today, -1),
  });
  const activityLogRepository = new ActivityLogRepository();
  for (const [index, digit] of Array.from(reviewsPerDay).entries()) {
    if (digit !== '0') {
      await activityLogRepository.addToDay({
        userId: id,
        date: addDays(today, -1 - index),
        reviewsDone: Number(digit),
        lessonsDone: 0,
      });
    }
  }
  return id;
}
