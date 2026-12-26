import type { PlanDayRecord } from '../modules/topics/plan-day.model';
import type { IPlanDayRepository, PlanDay } from '../modules/topics/plan-day.repository';

export class FakePlanDayRepository implements IPlanDayRepository {
  days: PlanDay[] = [];

  createMany(days: PlanDayRecord[]): Promise<void> {
    for (const day of days) {
      this.days.push({ ...day, id: `day-${String(this.days.length + 1)}` });
    }
    return Promise.resolve();
  }

  getForTopics(topicIds: string[]): Promise<PlanDay[]> {
    return Promise.resolve(this.days.filter((day) => topicIds.includes(day.topicId)));
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.days = this.days.filter((day) => day.topicId !== topicId);
    return Promise.resolve();
  }
}
