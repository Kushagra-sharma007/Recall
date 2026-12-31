import { PLAN_DAY_STATUS } from '../common/constants/topics';
import { NotFoundError } from '../common/errors/http-errors';
import type { CalendarDate } from '../common/utils/calendar-date';
import { countDays, type DayCounts } from '../modules/topics/count-days';
import type { PlanDayRecord } from '../modules/topics/plan-day.model';
import type { IPlanDayRepository, PlanDay } from '../modules/topics/plan-day.repository';

export class FakePlanDayRepository implements IPlanDayRepository {
  days: PlanDay[] = [];
  private createdCount = 0;

  createMany(days: PlanDayRecord[]): Promise<void> {
    for (const day of days) {
      this.createdCount += 1;
      this.days.push({ ...day, id: `day-${String(this.createdCount)}` });
    }
    return Promise.resolve();
  }

  getForTopics(topicIds: string[]): Promise<PlanDay[]> {
    return Promise.resolve(this.days.filter((day) => topicIds.includes(day.topicId)));
  }

  countByTopic(topicIds: string[]): Promise<Map<string, DayCounts>> {
    const counts = topicIds.map((topicId): [string, DayCounts] => [
      topicId,
      countDays(this.days.filter((day) => day.topicId === topicId)),
    ]);
    return Promise.resolve(new Map(counts));
  }

  getDay(topicId: string, dayNumber: number): Promise<PlanDay> {
    const foundDay = this.days.find(
      (day) => day.topicId === topicId && day.dayNumber === dayNumber,
    );
    return foundDay
      ? Promise.resolve(foundDay)
      : Promise.reject(new NotFoundError('Plan day', String(dayNumber), 'day number'));
  }

  getForLesson(lessonId: string): Promise<PlanDay> {
    const foundDay = this.days.find((day) => day.lessonId === lessonId);
    return foundDay
      ? Promise.resolve(foundDay)
      : Promise.reject(new NotFoundError('Plan day', lessonId, 'lesson'));
  }

  setLesson(id: string, lessonId: string): Promise<void> {
    this.days = this.days.map((day) => (day.id === id ? { ...day, lessonId } : day));
    return Promise.resolve();
  }

  complete(id: string, revisionDate?: CalendarDate): Promise<void> {
    this.days = this.days.map((day) =>
      day.id === id ? { ...day, status: PLAN_DAY_STATUS.COMPLETED, revisionDate } : day,
    );
    return Promise.resolve();
  }

  setUnlockDate(topicId: string, dayNumber: number, unlockDate: CalendarDate): Promise<void> {
    this.days = this.days.map((day) =>
      day.topicId === topicId && day.dayNumber === dayNumber ? { ...day, unlockDate } : day,
    );
    return Promise.resolve();
  }

  deleteMany(ids: string[]): Promise<void> {
    this.days = this.days.filter((day) => !ids.includes(day.id));
    return Promise.resolve();
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.days = this.days.filter((day) => day.topicId !== topicId);
    return Promise.resolve();
  }
}
