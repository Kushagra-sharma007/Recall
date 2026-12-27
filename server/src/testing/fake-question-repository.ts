import type { CalendarDate } from '../common/utils/calendar-date';
import type { QuestionRecord } from '../modules/questions/question.model';
import type { IQuestionRepository, Question } from '../modules/questions/question.repository';

export class FakeQuestionRepository implements IQuestionRepository {
  questions: Question[] = [];

  createMany(questions: QuestionRecord[]): Promise<void> {
    for (const question of questions) {
      this.questions.push({ ...question, id: `question-${String(this.questions.length + 1)}` });
    }
    return Promise.resolve();
  }

  getForLesson(lessonId: string): Promise<Question[]> {
    return Promise.resolve(this.questions.filter((question) => question.lessonId === lessonId));
  }

  getScheduledAfter(userId: string, date: CalendarDate): Promise<Question[]> {
    return Promise.resolve(
      this.questions.filter(
        (question) => question.userId === userId && question.nextReviewDate > date,
      ),
    );
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.questions = this.questions.filter((question) => question.topicId !== topicId);
    return Promise.resolve();
  }
}
