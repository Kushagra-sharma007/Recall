import { INPUT_TYPE } from '../../common/constants/topics';
import { getInvalidFields } from '../../testing/get-invalid-fields';
import { TopicAnalysisModel } from './topic-analysis.model';

const validAnalysis = {
  userId: 'user-1',
  title: 'Generative AI',
  inputType: INPUT_TYPE.TOPIC,
  subtopics: [{ title: 'What is Generative AI', minutes: 15 }],
};

describe('TopicAnalysisModel', () => {
  it('accepts a valid analysis and remembers when it was made', async () => {
    const analysis = new TopicAnalysisModel(validAnalysis);

    expect(await getInvalidFields(analysis)).toEqual([]);
    expect(analysis.createdAt).toBeInstanceOf(Date);
  });

  it('rejects an analysis without an owner', async () => {
    const analysis = new TopicAnalysisModel({ ...validAnalysis, userId: undefined });

    expect(await getInvalidFields(analysis)).toEqual(['userId']);
  });
});
