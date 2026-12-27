import { REVISIT_OPTION, REVISIT_OPTION_DAYS } from '../../common/constants/scheduling';
import { ValidationError } from '../../common/errors/http-errors';
import { type CalendarDate, getCalendarDate } from '../../common/utils/calendar-date';
import type { ReviewScheduler, ReviewWindow } from '../../core/scheduling/review-scheduler';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { IAttemptRepository } from '../reviews/attempt.repository';
import type { ITopicRepository } from '../topics/topic.repository';
import type { IUserRepository } from '../users/user.repository';
import type { IQuestionRepository } from './question.repository';
import type { QuestionContent } from './question.types';
import type { ChangedReviewDate, ChangeReviewDateRequest } from './review-date.types';
import { toQuestion } from './to-question';

export interface IQuestionService {
  /** Moves a question that was answered to the date the learner chose for the next review. */
  changeReviewDate(
    userId: string,
    questionId: string,
    request: ChangeReviewDateRequest,
  ): Promise<ChangedReviewDate>;
  starQuestion(userId: string, questionId: string): Promise<void>;
  unstarQuestion(userId: string, questionId: string): Promise<void>;
  /** Changes what the question says. Its type and its review dates stay the same. */
  editQuestion(userId: string, questionId: string, content: QuestionContent): Promise<void>;
  /** The reviews that were already done stay in the history of the learner. */
  deleteQuestion(userId: string, questionId: string): Promise<void>;
}

export interface QuestionServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly topicRepository: ITopicRepository;
  readonly questionRepository: IQuestionRepository;
  readonly attemptRepository: IAttemptRepository;
  readonly reviewScheduler: ReviewScheduler;
  readonly transactionRunner: ITransactionRunner;
}

export class QuestionService implements IQuestionService {
  constructor(private readonly dependencies: QuestionServiceDependencies) {}

  changeReviewDate(
    userId: string,
    questionId: string,
    request: ChangeReviewDateRequest,
  ): Promise<ChangedReviewDate> {
    const { questionRepository, attemptRepository, transactionRunner } = this.dependencies;
    return transactionRunner.run(async () => {
      const question = toQuestion(await questionRepository.getForUser(questionId, userId));
      const lastAttempt = await attemptRepository.getLast(questionId, userId);
      const reviewWindow = await this.getReviewWindow(userId, question.topicId);

      question.reschedule(this.getChosenDate(request, reviewWindow, lastAttempt.nextReviewDate));
      await questionRepository.saveReviewState(questionId, question.getReviewState());
      await attemptRepository.saveChosenOption(lastAttempt.id, request.option);
      return { questionId, nextReviewDate: question.nextReviewDate };
    });
  }

  starQuestion(userId: string, questionId: string): Promise<void> {
    return this.saveIsStarred(userId, questionId, true);
  }

  unstarQuestion(userId: string, questionId: string): Promise<void> {
    return this.saveIsStarred(userId, questionId, false);
  }

  async editQuestion(userId: string, questionId: string, content: QuestionContent): Promise<void> {
    const { questionRepository } = this.dependencies;
    const question = await questionRepository.getForUser(questionId, userId);
    if (question.type !== content.type) {
      const message = 'The type of a question cannot be changed';
      throw new ValidationError(message, [{ field: 'type', message }]);
    }
    await questionRepository.saveContent(questionId, content);
  }

  deleteQuestion(userId: string, questionId: string): Promise<void> {
    return this.dependencies.questionRepository.deleteForUser(questionId, userId);
  }

  private async saveIsStarred(
    userId: string,
    questionId: string,
    isStarred: boolean,
  ): Promise<void> {
    const { questionRepository } = this.dependencies;
    const question = await questionRepository.getForUser(questionId, userId);
    await questionRepository.saveIsStarred(question.id, isStarred);
  }

  private async getReviewWindow(userId: string, topicId: string): Promise<ReviewWindow> {
    const { userRepository, topicRepository } = this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const { targetDate } = await topicRepository.getForUser(topicId, userId);
    return {
      today: getCalendarDate(new Date(), settings.timeZone),
      targetDate: targetDate ?? undefined,
    };
  }

  private getChosenDate(
    request: ChangeReviewDateRequest,
    reviewWindow: ReviewWindow,
    recommendedDate: CalendarDate,
  ): CalendarDate {
    const { reviewScheduler } = this.dependencies;
    if (request.option === REVISIT_OPTION.CUSTOM_DATE) {
      if (!reviewScheduler.isAllowedDate(request.date, reviewWindow)) {
        const message = 'Choose a date after today and not after the target date of the topic';
        throw new ValidationError(message, [{ field: 'date', message }]);
      }
      return request.date;
    }
    if (request.option === REVISIT_OPTION.RECOMMENDED) {
      return recommendedDate;
    }
    return reviewScheduler.getDateInDays(REVISIT_OPTION_DAYS[request.option], reviewWindow);
  }
}
