import { NotFoundError } from '../common/errors/http-errors';
import type { LessonRecord } from '../modules/lessons/lesson.model';
import type { ILessonRepository, Lesson } from '../modules/lessons/lesson.repository';

export class FakeLessonRepository implements ILessonRepository {
  lessons: Lesson[] = [];

  create(data: LessonRecord): Promise<Lesson> {
    const lesson = { ...data, id: `lesson-${String(this.lessons.length + 1)}` };
    this.lessons.push(lesson);
    return Promise.resolve(lesson);
  }

  getForUser(id: string, userId: string): Promise<Lesson> {
    const lesson = this.lessons.find((candidate) => candidate.id === id);
    if (lesson?.userId !== userId) {
      return Promise.reject(new NotFoundError('Lesson', id));
    }
    return Promise.resolve(lesson);
  }

  getForTopic(topicId: string): Promise<Lesson[]> {
    return Promise.resolve(this.lessons.filter((lesson) => lesson.topicId === topicId));
  }

  setBrainDump(id: string, brainDumpId: string): Promise<void> {
    this.lessons = this.lessons.map((lesson) =>
      lesson.id === id ? { ...lesson, brainDumpId } : lesson,
    );
    return Promise.resolve();
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.lessons = this.lessons.filter((lesson) => lesson.topicId !== topicId);
    return Promise.resolve();
  }
}
