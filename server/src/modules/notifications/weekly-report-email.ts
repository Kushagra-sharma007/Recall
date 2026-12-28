import type { NotificationMessage } from '../../infrastructure/notifier/notifier';
import { buildEmail } from './email-layout';
import { formatCount } from './format-count';
import type { TopicMemory, WeeklyReport } from './weekly-report';

interface WeeklyReportRecipient {
  readonly name: string;
  readonly email: string;
  readonly appUrl: string;
}

export function buildWeeklyReportEmail(
  { name, email, appUrl }: WeeklyReportRecipient,
  report: WeeklyReport,
): NotificationMessage {
  return buildEmail(email, {
    subject: 'Your week on Recall',
    heading: `Hi ${name}, this was your week`,
    lines: [
      ...describeActivity(report),
      ...report.plans.map(
        ({ title, completedDays, totalDays }) =>
          `${title}: ${String(completedDays)} of ${formatCount(totalDays, 'day')} done.`,
      ),
      ...describeTopics(report.topicMemories),
      ...(report.mostMissedQuestion ? [`Most missed question: ${report.mostMissedQuestion}`] : []),
    ],
    buttonText: 'Open Recall',
    buttonUrl: appUrl,
    footer: 'You get this report every Sunday because it is on in your Recall settings.',
  });
}

function describeActivity(report: WeeklyReport): string[] {
  const { studyDays, streak, reviewsDone, correctPercent, lessonsDone } = report;
  if (studyDays === 0) {
    return ['You did not study last week. One short session is enough to start again.'];
  }
  const correct = correctPercent === undefined ? '' : `, ${String(correctPercent)}% correct`;
  return [
    `You studied on ${formatCount(studyDays, 'day')}. Your streak is ${formatCount(streak, 'day')}.`,
    `Questions reviewed: ${String(reviewsDone)}${correct}.`,
    `Lessons completed: ${String(lessonsDone)}.`,
  ];
}

function describeTopics(topicMemories: readonly TopicMemory[]): string[] {
  const [strongest, ...others] = topicMemories;
  const weakest = others.at(-1);
  return [
    ...(strongest ? [`Strongest topic: ${formatMemory(strongest)}.`] : []),
    ...(weakest ? [`Weakest topic: ${formatMemory(weakest)}.`] : []),
  ];
}

function formatMemory({ title, memoryPercent }: TopicMemory): string {
  return `${title} (${String(memoryPercent)}% remembered)`;
}
