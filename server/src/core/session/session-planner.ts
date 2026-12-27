import { GRADE, type Grade } from '../../common/constants/grading';
import type { QuestionType } from '../../common/constants/questions';
import { NEW_LESSON_MINUTES, QUESTION_MINUTES } from '../../common/constants/session';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';

export interface SessionQuestion {
  readonly id: string;
  readonly type: QuestionType;
  readonly nextReviewDate: CalendarDate;
  readonly topicMemoryPercent: number;
  readonly isStarred: boolean;
  /** The last grade and its date are missing until the first review. */
  readonly lastGrade?: Grade;
  readonly lastReviewDate?: CalendarDate;
}

export interface SessionRequest {
  readonly questions: readonly SessionQuestion[];
  readonly hasNewLesson: boolean;
  readonly dailyMinutes: number;
  readonly today: CalendarDate;
}

export interface PlannedSession {
  readonly reviews: readonly SessionQuestion[];
  readonly includesNewLesson: boolean;
  readonly estimatedMinutes: number;
  /** Due questions that did not fit in this session. */
  readonly remainingDue: number;
}

export class SessionPlanner {
  plan({ questions, hasNewLesson, dailyMinutes, today }: SessionRequest): PlannedSession {
    const dueQuestions = questions.filter((question) => question.nextReviewDate <= today);
    const reviews = pickUntilFull(sortByPriority(dueQuestions, today), dailyMinutes);
    const reviewMinutes = addUpMinutes(reviews);
    const minutesWithLesson = reviewMinutes + NEW_LESSON_MINUTES;
    const includesNewLesson = hasNewLesson && minutesWithLesson <= dailyMinutes;
    return {
      reviews,
      includesNewLesson,
      estimatedMinutes: includesNewLesson ? minutesWithLesson : reviewMinutes,
      remainingDue: dueQuestions.length - reviews.length,
    };
  }
}

function sortByPriority(
  questions: readonly SessionQuestion[],
  today: CalendarDate,
): SessionQuestion[] {
  const yesterday = addDays(today, -1);
  return [...questions].sort(
    (first, second) =>
      first.nextReviewDate.localeCompare(second.nextReviewDate) ||
      compareYesFirst(wasWrongOn(yesterday, first), wasWrongOn(yesterday, second)) ||
      first.topicMemoryPercent - second.topicMemoryPercent ||
      compareYesFirst(first.isStarred, second.isStarred),
  );
}

function wasWrongOn(date: CalendarDate, question: SessionQuestion): boolean {
  return question.lastGrade === GRADE.WRONG && question.lastReviewDate === date;
}

function compareYesFirst(first: boolean, second: boolean): number {
  return Number(second) - Number(first);
}

function pickUntilFull(
  questions: readonly SessionQuestion[],
  dailyMinutes: number,
): SessionQuestion[] {
  const picked: SessionQuestion[] = [];
  let usedMinutes = 0;
  for (const question of questions) {
    usedMinutes += QUESTION_MINUTES[question.type];
    if (usedMinutes > dailyMinutes) {
      break;
    }
    picked.push(question);
  }
  return picked;
}

function addUpMinutes(questions: readonly SessionQuestion[]): number {
  return questions.reduce((total, question) => total + QUESTION_MINUTES[question.type], 0);
}
