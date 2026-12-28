import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { getInvalidFields } from '../../testing/get-invalid-fields';
import { PlanDayModel } from './plan-day.model';

const validDay = {
  topicId: 'topic-1',
  dayNumber: 1,
  subtopics: [{ title: 'What is Generative AI', minutes: 15 }],
  estimatedMinutes: 15,
};

describe('PlanDayModel', () => {
  it('accepts a valid day', async () => {
    expect(await getInvalidFields(new PlanDayModel(validDay))).toEqual([]);
  });

  it('locks a new day', () => {
    expect(new PlanDayModel(validDay).status).toBe(PLAN_DAY_STATUS.LOCKED);
  });

  it('allows a day number only once in a topic', () => {
    expect(PlanDayModel.schema.indexes()).toContainEqual([
      { topicId: 1, dayNumber: 1 },
      expect.objectContaining({ unique: true }),
    ]);
  });

  it('rejects a status that does not exist', async () => {
    const day = new PlanDayModel({ ...validDay, status: 'SKIPPED' });

    expect(await getInvalidFields(day)).toEqual(['status']);
  });

  it('rejects a subtopic without minutes', async () => {
    const day = new PlanDayModel({ ...validDay, subtopics: [{ title: 'How LLMs work' }] });

    expect(await getInvalidFields(day)).toContain('subtopics.0.minutes');
  });
});
