import { INPUT_TYPE, TOPIC_MODE } from '../../common/constants/topics';
import { getInvalidFields } from '../../testing/get-invalid-fields';
import { TopicModel } from './topic.model';

const validTopic = {
  userId: 'user-1',
  title: 'Generative AI',
  inputType: INPUT_TYPE.TOPIC,
  mode: TOPIC_MODE.PLAN,
  minutesPerDay: 20,
};

describe('TopicModel', () => {
  it('accepts a topic without a target date', async () => {
    expect(await getInvalidFields(new TopicModel(validTopic))).toEqual([]);
  });

  it('requires every field except the target date', async () => {
    const invalidFields = await getInvalidFields(new TopicModel({}));

    expect(invalidFields.sort()).toEqual(['inputType', 'minutesPerDay', 'mode', 'title', 'userId']);
  });

  it('rejects a mode that does not exist', async () => {
    const topic = new TopicModel({ ...validTopic, mode: 'COURSE' });

    expect(await getInvalidFields(topic)).toEqual(['mode']);
  });

  it('rejects a target date that is not YYYY-MM-DD', async () => {
    const topic = new TopicModel({ ...validTopic, targetDate: '20 Dec 2026' });

    expect(await getInvalidFields(topic)).toEqual(['targetDate']);
  });
});
