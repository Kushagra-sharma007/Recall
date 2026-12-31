import { FIRST_REVIEW_STEP } from '../../common/constants/scheduling';
import { QUESTION_MINUTES } from '../../common/constants/session';
import type { ReviewScheduler, SchedulingContext } from '../../core/scheduling/review-scheduler';
import type { ChecklistItem } from '../brain-dumps/brain-dump.types';
import type { Lesson } from '../lessons/lesson.repository';
import { addUpPlannedMinutes, toPlannedQuestions } from './planned-minutes';
import type { IQuestionRepository, NewQuestion } from './question.repository';
import type { QuestionContent } from './question.types';

export interface CreateQuestionsDependencies {
  readonly questionRepository: IQuestionRepository;
  readonly reviewScheduler: ReviewScheduler;
}

/** What limits the review dates of a learner in one topic. */
export type ReviewLimits = Pick<SchedulingContext, 'today' | 'targetDate' | 'dailyMinutes'>;

export interface CreateQuestionsRequest {
  readonly lesson: Lesson;
  /** One question and one checklist item for every key point, in the same order. */
  readonly questions: readonly QuestionContent[];
  readonly checklist: readonly ChecklistItem[];
  readonly limits: ReviewLimits;
}

/** Saves the questions of a lesson. The key points the learner missed come back first. */
export async function createQuestions(
  { questionRepository, reviewScheduler }: CreateQuestionsDependencies,
  { lesson, questions, checklist, limits }: CreateQuestionsRequest,
): Promise<void> {
  const { id: lessonId, userId, topicId } = lesson;
  const plannedQuestions = await questionRepository.countScheduledAfter(userId, limits.today);
  const newQuestions: NewQuestion[] = [];
  for (const [keyPointIndex, content] of questions.entries()) {
    const reviewStep = getFirstReviewStep(checklist[keyPointIndex]);
    const nextReviewDate = reviewScheduler.recommendDate(reviewStep, {
      ...limits,
      questionMinutes: QUESTION_MINUTES[content.type],
      plannedMinutes: addUpPlannedMinutes(plannedQuestions),
    });
    newQuestions.push({
      ...content,
      userId,
      topicId,
      lessonId,
      keyPointIndex,
      reviewStep,
      nextReviewDate,
    });
    plannedQuestions.push(toPlannedQuestions({ type: content.type, nextReviewDate }));
  }
  await questionRepository.createMany(newQuestions);
}

function getFirstReviewStep(checklistItem: ChecklistItem | undefined): number {
  return checklistItem?.covered ? FIRST_REVIEW_STEP.REMEMBERED : FIRST_REVIEW_STEP.MISSED;
}
