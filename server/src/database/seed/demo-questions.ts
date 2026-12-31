import { FULL_PERCENT, GRADE, GRADE_MIN_PERCENT, type Grade } from '../../common/constants/grading';
import { FIRST_REVIEW_STEP } from '../../common/constants/scheduling';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';
import { FixedIntervalStrategy } from '../../core/scheduling/fixed-interval-strategy';
import type { Lesson } from '../../modules/lessons/lesson.repository';
import { QuestionModel } from '../../modules/questions/question.model';
import { writeQuestions } from '../../modules/questions/write-questions';
import { AttemptModel } from '../../modules/reviews/attempt.model';
import type { DemoQuestion } from './demo-data';

export interface DemoOwner {
  readonly userId: string;
  readonly topicId: string;
  readonly today: CalendarDate;
}

interface StudiedQuestions {
  readonly questions: DemoQuestion[];
  /** The day of the lesson. */
  readonly date: CalendarDate;
}

interface PastReview {
  readonly date: CalendarDate;
  readonly grade: Grade;
  readonly reviewStep: number;
  readonly nextReviewDate: CalendarDate;
}

const revisionStrategy = new FixedIntervalStrategy();

const MATCH_PERCENT: Readonly<Record<Grade, number>> = {
  [GRADE.CORRECT]: FULL_PERCENT,
  [GRADE.PARTIAL]: GRADE_MIN_PERCENT.PARTIAL,
  [GRADE.WRONG]: 0,
};

/** Saves the questions of a lesson with every review the demo learner has done. */
export async function createDemoQuestions(
  { userId, topicId, today }: DemoOwner,
  { id: lessonId, title, keyPoints }: Lesson,
  { questions, date }: StudiedQuestions,
): Promise<void> {
  const contents = await writeQuestions(
    { generateJson: () => Promise.resolve({ questions }) },
    { title, keyPoints },
  );
  for (const [keyPointIndex, question] of questions.entries()) {
    const firstStep = question.isCovered ? FIRST_REVIEW_STEP.REMEMBERED : FIRST_REVIEW_STEP.MISSED;
    const reviews = followLadder(question, firstStep, today);
    const lastReview = reviews.at(-1);
    const savedQuestion = await QuestionModel.create({
      ...contents[keyPointIndex],
      userId,
      topicId,
      lessonId,
      keyPointIndex,
      reviewStep: lastReview?.reviewStep ?? firstStep,
      nextReviewDate: lastReview?.nextReviewDate ?? getNextDate(date, firstStep),
      lastGrade: lastReview?.grade,
      lastReviewDate: lastReview?.date,
      isStarred: question.isStarred,
      createdAt: toMoment(date),
    });
    await saveAttempts({ userId, topicId, questionId: savedQuestion.id }, reviews);
  }
}

/** Noon in UTC is the same day in nearly every time zone. */
function toMoment(date: CalendarDate): Date {
  return new Date(`${date}T12:00:00Z`);
}

function followLadder(
  question: DemoQuestion,
  firstStep: number,
  today: CalendarDate,
): PastReview[] {
  let reviewStep = firstStep;
  return question.reviews.map(({ daysAgo, grade }) => {
    reviewStep = revisionStrategy.getNextStep(reviewStep, grade);
    const date = addDays(today, -daysAgo);
    return { date, grade, reviewStep, nextReviewDate: getNextDate(date, reviewStep) };
  });
}

function getNextDate(date: CalendarDate, reviewStep: number): CalendarDate {
  return addDays(date, revisionStrategy.getIntervalDays(reviewStep));
}

async function saveAttempts(
  ids: { userId: string; topicId: string; questionId: string },
  reviews: readonly PastReview[],
): Promise<void> {
  await AttemptModel.create(
    reviews.map(({ date, grade, nextReviewDate }) => ({
      ...ids,
      grade,
      matchPercent: MATCH_PERCENT[grade],
      nextReviewDate,
      createdAt: toMoment(date),
    })),
  );
}
