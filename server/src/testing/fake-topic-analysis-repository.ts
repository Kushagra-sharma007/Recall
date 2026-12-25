import { NotFoundError } from '../common/errors/http-errors';
import type {
  ITopicAnalysisRepository,
  NewTopicAnalysis,
  SavedTopicAnalysis,
} from '../modules/topics/topic-analysis.repository';

export class FakeTopicAnalysisRepository implements ITopicAnalysisRepository {
  private readonly analyses = new Map<string, SavedTopicAnalysis>();

  create(analysis: NewTopicAnalysis): Promise<SavedTopicAnalysis> {
    const id = `analysis-${String(this.analyses.size + 1)}`;
    const savedAnalysis = { ...analysis, id, createdAt: new Date() };
    this.analyses.set(id, savedAnalysis);
    return Promise.resolve(savedAnalysis);
  }

  getForUser(id: string, userId: string): Promise<SavedTopicAnalysis> {
    const analysis = this.analyses.get(id);
    if (analysis?.userId !== userId) {
      return Promise.reject(new NotFoundError('Topic analysis', id));
    }
    return Promise.resolve(analysis);
  }

  async takeForUser(id: string, userId: string): Promise<SavedTopicAnalysis> {
    const analysis = await this.getForUser(id, userId);
    this.analyses.delete(id);
    return analysis;
  }
}
