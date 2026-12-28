import { INPUT_TYPE, PLAN_DAY_STATUS, type PlanDayStatus } from '../../common/constants/topics';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';
import { calculateMatchPercent } from '../../core/grading/grading-rules';
import { ActivityLogRepository } from '../../modules/activity/activity-log.repository';
import { BrainDumpRepository } from '../../modules/brain-dumps/brain-dump.repository';
import { LessonRepository } from '../../modules/lessons/lesson.repository';
import { PlanDayRepository } from '../../modules/topics/plan-day.repository';
import { TopicRepository } from '../../modules/topics/topic.repository';
import type { DemoDay, DemoLesson, DemoTopic } from './demo-data';
import { createDemoQuestions, type DemoOwner } from './demo-questions';

const lessonRepository = new LessonRepository();
const activityLogRepository = new ActivityLogRepository();

export async function createDemoTopic(
  userId: string,
  demoTopic: DemoTopic,
  today: CalendarDate,
): Promise<void> {
  const { title, mode, minutesPerDay, targetInDays, days } = demoTopic;
  const { id: topicId } = await new TopicRepository().create({
    userId,
    title,
    mode,
    minutesPerDay,
    inputType: INPUT_TYPE.TOPIC,
    targetDate: targetInDays === undefined ? undefined : addDays(today, targetInDays),
  });
  let previousDay: DemoDay | undefined;
  for (const [index, day] of days.entries()) {
    await createDemoDay({ userId, topicId, today }, { day, previousDay, dayNumber: index + 1 });
    previousDay = day;
  }
}

interface DayToCreate {
  readonly day: DemoDay;
  readonly previousDay?: DemoDay;
  readonly dayNumber: number;
}

async function createDemoDay(
  owner: DemoOwner,
  { day, previousDay, dayNumber }: DayToCreate,
): Promise<void> {
  const { subtopics, completedDaysAgo, lesson } = day;
  const lessonId =
    lesson && completedDaysAgo
      ? await createDemoLesson(owner, day, {
          lesson,
          date: addDays(owner.today, -completedDaysAgo),
        })
      : undefined;
  const openedDaysAgo = previousDay?.completedDaysAgo;
  await new PlanDayRepository().createMany([
    {
      topicId: owner.topicId,
      dayNumber,
      subtopics,
      estimatedMinutes: subtopics.reduce((total, { minutes }) => total + minutes, 0),
      status: getStatus(dayNumber, lessonId),
      lessonId,
      unlockDate: openedDaysAgo ? addDays(owner.today, 1 - openedDaysAgo) : undefined,
    },
  ]);
}

function getStatus(dayNumber: number, lessonId?: string): PlanDayStatus {
  if (lessonId !== undefined) {
    return PLAN_DAY_STATUS.COMPLETED;
  }
  return dayNumber === 1 ? PLAN_DAY_STATUS.AVAILABLE : PLAN_DAY_STATUS.LOCKED;
}

async function createDemoLesson(
  owner: DemoOwner,
  { subtopics }: DemoDay,
  { lesson, date }: { lesson: DemoLesson; date: CalendarDate },
): Promise<string> {
  const { userId, topicId } = owner;
  const { questions, brainDump, ...content } = lesson;
  const title = new Intl.ListFormat('en').format(subtopics.map((subtopic) => subtopic.title));
  const savedLesson = await lessonRepository.create({ userId, topicId, title, ...content });
  const covered = questions.filter(({ isCovered }) => isCovered).length;
  const { id: brainDumpId } = await new BrainDumpRepository().create({
    userId,
    topicId,
    lessonId: savedLesson.id,
    text: brainDump,
    checklist: lesson.keyPoints.map((keyPoint, index) => ({
      keyPoint,
      covered: questions[index]?.isCovered ?? false,
    })),
    scorePercent: calculateMatchPercent(covered, questions.length),
    isApproximate: false,
  });
  await lessonRepository.setBrainDump(savedLesson.id, brainDumpId);
  await createDemoQuestions(owner, savedLesson, { questions, date });
  await activityLogRepository.addToDay({ userId, date, reviewsDone: 0, lessonsDone: 1 });
  return savedLesson.id;
}
