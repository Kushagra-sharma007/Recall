import { NotFoundError } from '../common/errors/http-errors';
import type { LinkContentRecord } from '../modules/topics/link-content.model';
import type {
  ILinkContentRepository,
  LinkContent,
} from '../modules/topics/link-content.repository';

export class FakeLinkContentRepository implements ILinkContentRepository {
  contents: LinkContent[] = [];

  create(content: LinkContentRecord): Promise<LinkContent> {
    const linkContent = { ...content, id: `link-content-${String(this.contents.length + 1)}` };
    this.contents.push(linkContent);
    return Promise.resolve(linkContent);
  }

  getForTopic(topicId: string): Promise<LinkContent> {
    const content = this.contents.find((candidate) => candidate.topicId === topicId);
    return content
      ? Promise.resolve(content)
      : Promise.reject(new NotFoundError('Link content', topicId, 'topic'));
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.contents = this.contents.filter((content) => content.topicId !== topicId);
    return Promise.resolve();
  }
}
