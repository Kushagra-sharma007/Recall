import request from 'supertest';

import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import { createTopicServiceWithFakes } from '../../testing/create-topic-service';

const EXISTING_PATH = '/api/topics/existing';

/** The logged-in user has "React useEffect", another learner has "Docker". */
async function setUpApp() {
  const { topicService, topicRepository } = createTopicServiceWithFakes();
  await topicRepository.create({ userId: TEST_USER_ID, title: 'React useEffect' });
  await topicRepository.create({ userId: 'another-user', title: 'Docker' });
  return createTestApp({ topicService });
}

describe('POST /api/topics/existing', () => {
  it('finds a topic that was typed with other capital letters', async () => {
    const response = await request(await setUpApp())
      .post(EXISTING_PATH)
      .send({ input: 'react useeffect' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      existingTopic: { topicId: 'topic-1', title: 'React useEffect' },
    });
  });

  it.each([
    ['a new topic', 'React useState'],
    ['the topic of another learner', 'Docker'],
  ])('finds nothing for %s', async (_case, input) => {
    const response = await request(await setUpApp())
      .post(EXISTING_PATH)
      .send({ input });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({});
  });
});
