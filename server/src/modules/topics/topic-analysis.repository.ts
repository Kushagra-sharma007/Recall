import {
  BaseRepository,
  type Entity,
  type StoredRecord,
} from '../../common/repositories/base.repository';
import { TopicAnalysisModel, type TopicAnalysisRecord } from './topic-analysis.model';

export type SavedTopicAnalysis = Entity<TopicAnalysisRecord>;
export type NewTopicAnalysis = Omit<TopicAnalysisRecord, 'createdAt'>;

export interface ITopicAnalysisRepository {
  create(analysis: NewTopicAnalysis): Promise<SavedTopicAnalysis>;
  getForUser(id: string, userId: string): Promise<SavedTopicAnalysis>;
  /** Returns the learner's analysis and removes it, so one analysis can start only one topic. */
  takeForUser(id: string, userId: string): Promise<SavedTopicAnalysis>;
}

const TOPIC_ANALYSIS_ENTITY_NAME = 'Topic analysis';

export class TopicAnalysisRepository
  extends BaseRepository<TopicAnalysisRecord>
  implements ITopicAnalysisRepository
{
  constructor() {
    super(TopicAnalysisModel, TOPIC_ANALYSIS_ENTITY_NAME);
  }

  async getForUser(id: string, userId: string): Promise<SavedTopicAnalysis> {
    this.ensureValidId(id);
    const record = await this.model
      .findOne({ _id: id, userId })
      .lean<StoredRecord<TopicAnalysisRecord>>();
    return this.toFoundEntity(record, id);
  }

  async takeForUser(id: string, userId: string): Promise<SavedTopicAnalysis> {
    this.ensureValidId(id);
    const record = await this.model
      .findOneAndDelete({ _id: id, userId })
      .lean<StoredRecord<TopicAnalysisRecord>>();
    return this.toFoundEntity(record, id);
  }
}
