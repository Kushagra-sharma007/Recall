import { NotFoundError } from '../common/errors/http-errors';
import type { CalendarDate } from '../common/utils/calendar-date';
import { type PlannedQuestions, toPlannedQuestions } from '../modules/questions/planned-minutes';
import type {
  IQuestionRepository,
  NewQuestion,
  ReviewState,
  SavedQuestion,
} from '../modules/questions/question.repository';
import type { QuestionContent } from '../modules/questions/question.types';

export class FakeQuestionRepository implements IQuestionRepository {
  questions: SavedQuestion[] = [];

  createMany(questions: NewQuestion[]): Promise<void> {
    for (const question of questions) {
      const id = `question-${String(this.questions.length + 1)}`;
      this.questions.push({ ...question, id, createdAt: new Date() });
    }
    return Promise.resolve();
  }

  getForUser(id: string, userId: string): Promise<SavedQuestion> {
    const question = this.questions.find((candidate) => candidate.id === id);
    if (question?.userId !== userId) {
      return Promise.reject(new NotFoundError('Question', id));
    }
    return Promise.resolve(question);
  }

  getAllForUser(userId: string): Promise<SavedQuestion[]> {
    return Promise.resolve(this.questions.filter((question) => question.userId === userId));
  }

  getManyForUser(ids: string[], userId: string): Promise<SavedQuestion[]> {
    return Promise.resolve(
      this.questions.filter((question) => ids.includes(question.id) && question.userId === userId),
    );
  }

  getForLesson(lessonId: string): Promise<SavedQuestion[]> {
    return Promise.resolve(this.questions.filter((question) => question.lessonId === lessonId));
  }

  getScheduledAfter(userId: string, date: CalendarDate): Promise<SavedQuestion[]> {
    return Promise.resolve(
      this.questions.filter(
        (question) => question.userId === userId && question.nextReviewDate > date,
      ),
    );
  }

  async countScheduledAfter(userId: string, date: CalendarDate): Promise<PlannedQuestions[]> {
    return (await this.getScheduledAfter(userId, date)).map(toPlannedQuestions);
  }

  saveReviewState(id: string, reviewState: ReviewState): Promise<void> {
    this.questions = this.questions.map((question) =>
      question.id === id ? { ...question, ...reviewState } : question,
    );
    return Promise.resolve();
  }

  saveIsStarred(id: string, isStarred: boolean): Promise<void> {
    this.questions = this.questions.map((question) =>
      question.id === id ? { ...question, isStarred } : question,
    );
    return Promise.resolve();
  }

  saveContent(id: string, content: QuestionContent): Promise<void> {
    this.questions = this.questions.map((question) =>
      question.id === id ? { ...question, ...content } : question,
    );
    return Promise.resolve();
  }

  async deleteForUser(id: string, userId: string): Promise<void> {
    const deletedQuestion = await this.getForUser(id, userId);
    this.questions = this.questions.filter((question) => question.id !== deletedQuestion.id);
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.questions = this.questions.filter((question) => question.topicId !== topicId);
    return Promise.resolve();
  }
}
