import { QUESTION_MINUTES } from '../../common/constants/session';
import type { ReviewScheduler } from '../../core/scheduling/review-scheduler';
import type { Topic } from '../topics/topic.repository';
import type { ReviewLimits } from './create-questions';
import { addUpPlannedMinutes, toPlannedQuestions } from './planned-minutes';
import type { IQuestionRepository } from './question.repository';
import { toQuestion } from './to-question';

interface MoveReviewsDependencies {
  readonly questionRepository: IQuestionRepository;
  readonly reviewScheduler: ReviewScheduler;
}

/** Moves the reviews of a topic that are planned after its new target date. */
export async function moveReviewsBeforeTargetDate(
  { questionRepository, reviewScheduler }: MoveReviewsDependencies,
  { id: topicId, userId }: Pick<Topic, 'id' | 'userId'>,
  limits: ReviewLimits & Required<Pick<ReviewLimits, 'targetDate'>>,
): Promise<void> {
  const laterQuestions = await questionRepository.getScheduledAfter(userId, limits.today);
  const lateQuestions = laterQuestions.filter(
    (question) => question.topicId === topicId && question.nextReviewDate > limits.targetDate,
  );
  const plannedQuestions = laterQuestions
    .filter((question) => !lateQuestions.includes(question))
    .map(toPlannedQuestions);
  for (const question of lateQuestions.map(toQuestion)) {
    const newDate = reviewScheduler.moveBeforeTargetDate(question.nextReviewDate, {
      ...limits,
      questionMinutes: QUESTION_MINUTES[question.type],
      plannedMinutes: addUpPlannedMinutes(plannedQuestions),
    });
    question.reschedule(newDate);
    plannedQuestions.push(toPlannedQuestions(question));
    await questionRepository.saveReviewState(question.id, question.getReviewState());
  }
}
