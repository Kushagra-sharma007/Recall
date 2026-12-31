import { now } from 'mongoose';

import { INPUT_TYPE, TOPIC_MODE } from '../common/constants/topics';
import { NotFoundError } from '../common/errors/http-errors';
import type { CalendarDate } from '../common/utils/calendar-date';
import type { TopicRecord } from '../modules/topics/topic.model';
import type { ITopicRepository, Topic, TopicPlan } from '../modules/topics/topic.repository';

export class FakeTopicRepository implements ITopicRepository {
  topics: Topic[] = [];

  create(data: Partial<TopicRecord>): Promise<Topic> {
    const topic = { ...buildNewTopic(`topic-${String(this.topics.length + 1)}`), ...data };
    this.topics.push(topic);
    return Promise.resolve(topic);
  }

  getForUser(id: string, userId: string): Promise<Topic> {
    const topic = this.topics.find((candidate) => candidate.id === id);
    if (topic?.userId !== userId) {
      return Promise.reject(new NotFoundError('Topic', id));
    }
    return Promise.resolve(topic);
  }

  getAllForUser(userId: string): Promise<Topic[]> {
    return Promise.resolve(this.topics.filter((topic) => topic.userId === userId).reverse());
  }

  savePlan(id: string, plan: TopicPlan): Promise<void> {
    this.topics = this.topics.map((topic) => (topic.id === id ? { ...topic, ...plan } : topic));
    return Promise.resolve();
  }

  saveTargetDate(id: string, targetDate?: CalendarDate): Promise<void> {
    this.topics = this.topics.map((topic) => (topic.id === id ? { ...topic, targetDate } : topic));
    return Promise.resolve();
  }

  async deleteForUser(id: string, userId: string): Promise<void> {
    const deletedTopic = await this.getForUser(id, userId);
    this.topics = this.topics.filter((topic) => topic !== deletedTopic);
  }
}

function buildNewTopic(id: string): Topic {
  const createdAt = now();
  return {
    id,
    userId: '',
    title: '',
    inputType: INPUT_TYPE.TOPIC,
    mode: TOPIC_MODE.PLAN,
    minutesPerDay: 0,
    createdAt,
    updatedAt: createdAt,
  };
}
