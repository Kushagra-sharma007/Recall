import { getCalendarDate } from '../../common/utils/calendar-date';
import { getCurrentStreakDays } from '../../core/streak/streak-rules';
import type { INotifier } from '../../infrastructure/notifier/notifier';
import { getSavedStreak } from '../activity/user-streak';
import type { ISessionService } from '../sessions/session.service';
import type { IUserRepository, User } from '../users/user.repository';
import { isReminderDue, isWeeklyReportDue } from './due-emails';
import { buildReminderEmail } from './reminder-email';
import { getWeeklyReport, type WeeklyReportDependencies } from './weekly-report';
import { buildWeeklyReportEmail } from './weekly-report-email';

export interface INotificationService {
  /** Sends every reminder and weekly report that is due at this moment. */
  sendDueEmails(now: Date): Promise<void>;
}

export interface NotificationServiceDependencies extends WeeklyReportDependencies {
  readonly userRepository: IUserRepository;
  readonly sessionService: ISessionService;
  readonly notifier: INotifier;
  /** The address of the website, for the button in an email. */
  readonly appUrl: string;
}

export class NotificationService implements INotificationService {
  constructor(private readonly dependencies: NotificationServiceDependencies) {}

  async sendDueEmails(now: Date): Promise<void> {
    const { userRepository, notifier } = this.dependencies;
    const users = (await userRepository.getEmailSubscribers()).filter(
      (user) => isReminderDue(user, now) || isWeeklyReportDue(user, now),
    );
    if (users.length === 0) {
      return;
    }
    // Checked before an email is marked as sent, so nothing is lost while the email server is down.
    await notifier.checkConnection();
    for (const user of users) {
      await this.sendSafely(user, () => this.sendReminder(user, now));
      await this.sendSafely(user, () => this.sendWeeklyReport(user, now));
    }
  }

  /** A problem with one learner must not stop the emails of the others. */
  private async sendSafely(user: User, sendEmail: () => Promise<void>): Promise<void> {
    try {
      await sendEmail();
    } catch (error) {
      console.error(`No email was sent to user ${user.id}`, error);
    }
  }

  private async sendReminder(user: User, now: Date): Promise<void> {
    if (!isReminderDue(user, now)) {
      return;
    }
    const { userRepository, sessionService, notifier, appUrl } = this.dependencies;
    const session = await sessionService.getTodaySession(user.id);
    const isNothingDue = session.reviews.length === 0 && session.newLesson === undefined;
    if (isNothingDue || !(await userRepository.claimEmail(user, 'lastReminderSentAt', now))) {
      return;
    }
    const today = getCalendarDate(now, user.settings.timeZone);
    const streak = getCurrentStreakDays(getSavedStreak(user), today);
    const { name, email } = user;
    await notifier.send(buildReminderEmail({ name, email, session, streak, appUrl }));
  }

  private async sendWeeklyReport(user: User, now: Date): Promise<void> {
    if (!isWeeklyReportDue(user, now)) {
      return;
    }
    const { userRepository, notifier, appUrl } = this.dependencies;
    const report = await getWeeklyReport(this.dependencies, user, now);
    if (await userRepository.claimEmail(user, 'lastWeeklyReportAt', now)) {
      const { name, email } = user;
      await notifier.send(buildWeeklyReportEmail({ name, email, appUrl }, report));
    }
  }
}
