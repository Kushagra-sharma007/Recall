import { BaseRepository, type Entity } from '../../common/repositories/base.repository';
import { TopicModel, type TopicRecord } from './topic.model';

export type Topic = Entity<TopicRecord>;

export interface ITopicRepository {
  create(data: Partial<TopicRecord>): Promise<Topic>;
}

const TOPIC_ENTITY_NAME = 'Topic';

export class TopicRepository extends BaseRepository<TopicRecord> implements ITopicRepository {
  constructor() {
    super(TopicModel, TOPIC_ENTITY_NAME);
  }
}
