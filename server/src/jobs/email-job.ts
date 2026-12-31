import { schedule } from 'node-cron';

import { EMAIL_JOB_SCHEDULE } from '../common/constants/notifications';
import type { INotificationService } from '../modules/notifications/notification.service';

/** Sends the emails that are due. A run that takes too long is not started twice. */
export function startEmailJob(notificationService: INotificationService): void {
  schedule(EMAIL_JOB_SCHEDULE, () => sendDueEmails(notificationService), { noOverlap: true });
}

async function sendDueEmails(notificationService: INotificationService): Promise<void> {
  try {
    await notificationService.sendDueEmails(new Date());
  } catch (error) {
    console.error('The email job failed and runs again later', error);
  }
}
