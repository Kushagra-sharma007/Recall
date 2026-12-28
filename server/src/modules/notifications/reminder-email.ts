import type { NotificationMessage } from '../../infrastructure/notifier/notifier';
import type { TodaySession } from '../sessions/session.types';
import { buildEmail } from './email-layout';
import { formatCount } from './format-count';

interface Reminder {
  readonly name: string;
  readonly email: string;
  readonly session: TodaySession;
  readonly streak: number;
  readonly appUrl: string;
}

export function buildReminderEmail(reminder: Reminder): NotificationMessage {
  const { name, email, session, streak, appUrl } = reminder;
  const minutes = formatCount(Math.ceil(session.estimatedMinutes), 'minute');
  return buildEmail(email, {
    subject: `Your ${minutes} on Recall today`,
    heading: `Hi ${name}, today's session is ready`,
    lines: [
      `${listSessionParts(session)}, about ${minutes}.`,
      streak > 0
        ? `You have a streak of ${formatCount(streak, 'day')}. Study today to keep it.`
        : 'Study today to start a new streak.',
    ],
    buttonText: 'Start today’s session',
    buttonUrl: appUrl,
    footer: 'You get this reminder because it is on in your Recall settings.',
  });
}

function listSessionParts({ reviews, newLesson }: TodaySession): string {
  const parts: string[] = [];
  if (reviews.length > 0) {
    parts.push(formatCount(reviews.length, 'review'));
  }
  if (newLesson) {
    parts.push(`a new lesson in “${newLesson.topicTitle}”`);
  }
  const text = parts.join(' and ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
