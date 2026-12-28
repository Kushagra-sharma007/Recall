import { NotFoundError } from '../../common/errors/http-errors';
import {
  BaseRepository,
  type Entity,
  type StoredRecord,
} from '../../common/repositories/base.repository';
import { LinkContentModel, type LinkContentRecord } from './link-content.model';

export type LinkContent = Entity<LinkContentRecord>;

export interface ILinkContentRepository {
  create(content: LinkContentRecord): Promise<LinkContent>;
  getForTopic(topicId: string): Promise<LinkContent>;
  /** Changes nothing for a topic that did not start from a link. */
  deleteForTopic(topicId: string): Promise<void>;
}

const LINK_CONTENT_ENTITY_NAME = 'Link content';

export class LinkContentRepository
  extends BaseRepository<LinkContentRecord>
  implements ILinkContentRepository
{
  constructor() {
    super(LinkContentModel, LINK_CONTENT_ENTITY_NAME);
  }

  async getForTopic(topicId: string): Promise<LinkContent> {
    const record = await this.model.findOne({ topicId }).lean<StoredRecord<LinkContentRecord>>();
    if (record === null) {
      throw new NotFoundError(this.entityName, topicId, 'topic');
    }
    return this.toEntity(record);
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteOne({ topicId });
  }
}
