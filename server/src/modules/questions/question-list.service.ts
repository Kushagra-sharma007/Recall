import type { CalendarDate } from '../../common/utils/calendar-date';
import type { MemoryCalculator } from '../../core/memory/memory-calculator';
import type { ITopicRepository, Topic } from '../topics/topic.repository';
import { getLearnerToday } from '../users/learner-today';
import type { IUserRepository } from '../users/user.repository';
import type { IQuestionRepository, SavedQuestion } from './question.repository';
import type { QuestionDetail } from './question-list.types';
import { getTopicMemoryPercent, type LearnerDay } from './topic-memory';

export interface IQuestionListService {
  /** The starred questions of every topic. The next one to review comes first. */
  getStarredQuestions(userId: string): Promise<QuestionDetail[]>;
  /** All questions of one topic. The next one to review comes first. */
  getTopicQuestions(userId: string, topicId: string): Promise<QuestionDetail[]>;
}

export interface QuestionListServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly topicRepository: ITopicRepository;
  readonly questionRepository: IQuestionRepository;
  readonly memoryCalculator: MemoryCalculator;
}

export class QuestionListService implements IQuestionListService {
  constructor(private readonly dependencies: QuestionListServiceDependencies) {}

  async getStarredQuestions(userId: string): Promise<QuestionDetail[]> {
    const topics = await this.dependencies.topicRepository.getAllForUser(userId);
    const questions = await this.getQuestionsOfTopics(userId, topics);
    return questions.filter((question) => question.isStarred);
  }

  async getTopicQuestions(userId: string, topicId: string): Promise<QuestionDetail[]> {
    const topic = await this.dependencies.topicRepository.getForUser(topicId, userId);
    return this.getQuestionsOfTopics(userId, [topic]);
  }

  private async getQuestionsOfTopics(
    userId: string,
    topics: readonly Topic[],
  ): Promise<QuestionDetail[]> {
    const { userRepository, questionRepository } = this.dependencies;
    const { settings, today } = await getLearnerToday(userRepository, userId);
    const { timeZone } = settings;
    const questions = await questionRepository.getAllForUser(userId);

    return topics
      .flatMap((topic) => this.toQuestionDetails(topic, questions, { today, timeZone }))
      .sort((first, second) => first.nextReviewDate.localeCompare(second.nextReviewDate));
  }

  private toQuestionDetails(
    { id: topicId, title: topicTitle }: Topic,
    allQuestions: readonly SavedQuestion[],
    day: LearnerDay,
  ): QuestionDetail[] {
    const { memoryCalculator } = this.dependencies;
    const questions = allQuestions.filter((question) => question.topicId === topicId);
    const topicMemoryPercent = getTopicMemoryPercent(memoryCalculator, questions, day);
    return questions.map((question) => ({
      ...toQuestionDetail(question, day.today),
      topicTitle,
      topicMemoryPercent,
    }));
  }
}

function toQuestionDetail(
  question: SavedQuestion,
  today: CalendarDate,
): Omit<QuestionDetail, 'topicTitle' | 'topicMemoryPercent'> {
  const { id: questionId, topicId, type, text, explanation, nextReviewDate } = question;
  const { options, correctOptionId, modelAnswer, answerPoints } = question;
  const { isStarred = false, lastGrade } = question;
  return {
    questionId,
    type,
    text,
    explanation,
    options,
    correctOptionId,
    modelAnswer,
    answerPoints,
    topicId,
    isStarred,
    lastGrade,
    nextReviewDate,
    isDue: nextReviewDate <= today,
  };
}
