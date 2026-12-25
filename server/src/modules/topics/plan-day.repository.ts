import { BaseRepository } from '../../common/repositories/base.repository';
import { PlanDayModel, type PlanDayRecord } from './plan-day.model';

export interface IPlanDayRepository {
  createMany(days: PlanDayRecord[]): Promise<void>;
}

const PLAN_DAY_ENTITY_NAME = 'Plan day';

export class PlanDayRepository extends BaseRepository<PlanDayRecord> implements IPlanDayRepository {
  constructor() {
    super(PlanDayModel, PLAN_DAY_ENTITY_NAME);
  }

  async createMany(days: PlanDayRecord[]): Promise<void> {
    await this.model.insertMany(days);
  }
}
