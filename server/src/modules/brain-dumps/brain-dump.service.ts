import { calculateMatchPercent } from '../../core/grading/grading-rules';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ILessonRepository, Lesson } from '../lessons/lesson.repository';
import { countCovered, toBrainDumpResult } from './brain-dump-result';
import type { BrainDump, IBrainDumpRepository } from './brain-dump.repository';
import type { BrainDumpResult, SubmitBrainDumpRequest } from './brain-dump.types';
import { checkKeyPoints, type KeyPointCheck } from './check-key-points';

export interface IBrainDumpService {
  /** Checks what the learner remembers of a lesson. Only the first brain dump of a lesson counts. */
  submitBrainDump(
    userId: string,
    lessonId: string,
    request: SubmitBrainDumpRequest,
  ): Promise<BrainDumpResult>;
}

export interface BrainDumpServiceDependencies {
  readonly lessonRepository: ILessonRepository;
  readonly brainDumpRepository: IBrainDumpRepository;
  readonly llmProvider: ILLMProvider;
  readonly transactionRunner: ITransactionRunner;
}

interface CheckedBrainDump extends KeyPointCheck {
  text: string;
}

export class BrainDumpService implements IBrainDumpService {
  constructor(private readonly dependencies: BrainDumpServiceDependencies) {}

  async submitBrainDump(
    userId: string,
    lessonId: string,
    request: SubmitBrainDumpRequest,
  ): Promise<BrainDumpResult> {
    const { lessonRepository, brainDumpRepository } = this.dependencies;
    const lesson = await lessonRepository.getForUser(lessonId, userId);
    if (lesson.brainDumpId !== undefined) {
      return toBrainDumpResult(await brainDumpRepository.getForUser(lesson.brainDumpId, userId));
    }
    const checkedBrainDump = await this.checkBrainDump(lesson.keyPoints, request);
    return toBrainDumpResult(await this.saveBrainDump(lesson, checkedBrainDump));
  }

  private async checkBrainDump(
    keyPoints: readonly string[],
    { text, dontRemember }: SubmitBrainDumpRequest,
  ): Promise<CheckedBrainDump> {
    if (dontRemember) {
      const checklist = keyPoints.map((keyPoint) => ({ keyPoint, covered: false }));
      return { text: '', checklist, isApproximate: false };
    }
    return { text, ...(await checkKeyPoints(this.dependencies.llmProvider, keyPoints, text)) };
  }

  private saveBrainDump(lesson: Lesson, checkedBrainDump: CheckedBrainDump): Promise<BrainDump> {
    const { lessonRepository, brainDumpRepository, transactionRunner } = this.dependencies;
    const { id: lessonId, userId, topicId } = lesson;
    const { checklist } = checkedBrainDump;
    return transactionRunner.run(async () => {
      // The lesson can be open in two tabs at once, and only the first brain dump is kept.
      const { brainDumpId } = await lessonRepository.getForUser(lessonId, userId);
      if (brainDumpId !== undefined) {
        return brainDumpRepository.getForUser(brainDumpId, userId);
      }
      const brainDump = await brainDumpRepository.create({
        userId,
        topicId,
        lessonId,
        scorePercent: calculateMatchPercent(countCovered(checklist), checklist.length),
        ...checkedBrainDump,
      });
      await lessonRepository.setBrainDump(lessonId, brainDump.id);
      return brainDump;
    });
  }
}
