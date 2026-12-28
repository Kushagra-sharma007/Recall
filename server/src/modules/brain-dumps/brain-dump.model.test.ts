import { getInvalidFields } from '../../testing/get-invalid-fields';
import { BrainDumpModel } from './brain-dump.model';

const validBrainDump = {
  userId: 'learner-1',
  topicId: 'topic-1',
  lessonId: 'lesson-1',
  text: 'A container holds an app',
  checklist: [{ keyPoint: 'A container holds an app and what it needs', covered: true }],
  scorePercent: 100,
  isApproximate: false,
};

describe('BrainDumpModel', () => {
  it.each(['A container holds an app', ''])('accepts the text "%s"', async (text) => {
    const brainDump = new BrainDumpModel({ ...validBrainDump, text });

    expect(await getInvalidFields(brainDump)).toEqual([]);
  });

  it('allows one brain dump for each lesson', () => {
    expect(BrainDumpModel.schema.indexes()).toContainEqual([
      { lessonId: 1 },
      expect.objectContaining({ unique: true }),
    ]);
  });

  it.each(['userId', 'topicId', 'lessonId', 'scorePercent', 'isApproximate'])(
    'rejects a brain dump without %s',
    async (field) => {
      const brainDump = new BrainDumpModel({ ...validBrainDump, [field]: undefined });

      expect(await getInvalidFields(brainDump)).toEqual([field]);
    },
  );
});
