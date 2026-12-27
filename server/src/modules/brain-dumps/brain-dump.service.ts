import { getCalendarDate } from '../../common/utils/calendar-date';
import { calculateMatchPercent } from '../../core/grading/grading-rules';
import type { ReviewScheduler } from '../../core/scheduling/review-scheduler';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import { recordActivity, type RecordActivityDependencies } from '../activity/record-activity';
import type { ILessonRepository, Lesson } from '../lessons/lesson.repository';
import { createQuestions } from '../questions/create-questions';
import type { IQuestionRepository } from '../questions/question.repository';
import type { QuestionContent } from '../questions/question.types';
import { writeQuestions } from '../questions/write-questions';
import { completeDay } from '../topics/complete-day';
import type { IPlanDayRepository } from '../topics/plan-day.repository';
import type { ITopicRepository } from '../topics/topic.repository';
import { countCovered, toBrainDumpResult } from './brain-dump-result';
import type { BrainDump, IBrainDumpRepository } from './brain-dump.repository';
import type { BrainDumpResult, SubmitBrainDumpRequest } from './brain-dump.types';
import { checkKeyPoints, type KeyPointCheck } from './check-key-points';

export interface IBrainDumpService {
  /**
   * Checks what the learner remembers of a lesson, saves a question for every key point
   * and completes the day. Only the first brain dump of a lesson counts.
   */
  submitBrainDump(
    userId: string,
    lessonId: string,
    request: SubmitBrainDumpRequest,
  ): Promise<BrainDumpResult>;
}

export interface BrainDumpServiceDependencies extends RecordActivityDependencies {
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly lessonRepository: ILessonRepository;
  readonly brainDumpRepository: IBrainDumpRepository;
  readonly questionRepository: IQuestionRepository;
  readonly reviewScheduler: ReviewScheduler;
  readonly llmProvider: ILLMProvider;
  readonly transactionRunner: ITransactionRunner;
}

interface CheckedBrainDump extends KeyPointCheck {
  text: string;
}

interface StudyResult {
  readonly checkedBrainDump: CheckedBrainDump;
  readonly questions: readonly QuestionContent[];
}

export class BrainDumpService implements IBrainDumpService {
  constructor(private readonly dependencies: BrainDumpServiceDependencies) {}

  async submitBrainDump(
    userId: string,
    lessonId: string,
    request: SubmitBrainDumpRequest,
  ): Promise<BrainDumpResult> {
    const { lessonRepository, brainDumpRepository, questionRepository } = this.dependencies;
    const lesson = await lessonRepository.getForUser(lessonId, userId);
    const brainDump =
      lesson.brainDumpId === undefined
        ? await this.checkAndSave(lesson, request)
        : await brainDumpRepository.getForUser(lesson.brainDumpId, userId);
    return toBrainDumpResult(brainDump, await questionRepository.getForLesson(lessonId));
  }

  private async checkAndSave(lesson: Lesson, request: SubmitBrainDumpRequest): Promise<BrainDump> {
    const [checkedBrainDump, questions] = await Promise.all([
      this.checkBrainDump(lesson.keyPoints, request),
      writeQuestions(this.dependencies.llmProvider, lesson),
    ]);
    return this.saveOnce(lesson, { checkedBrainDump, questions });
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

  private saveOnce({ id: lessonId, userId }: Lesson, result: StudyResult): Promise<BrainDump> {
    const { lessonRepository, brainDumpRepository, transactionRunner } = this.dependencies;
    return transactionRunner.run(async () => {
      // The lesson can be open in two tabs at once, and only the first brain dump is kept.
      const lesson = await lessonRepository.getForUser(lessonId, userId);
      if (lesson.brainDumpId !== undefined) {
        return brainDumpRepository.getForUser(lesson.brainDumpId, userId);
      }
      const brainDump = await this.saveBrainDump(lesson, result.checkedBrainDump);
      await this.scheduleNextSteps(lesson, brainDump, result.questions);
      return brainDump;
    });
  }

  private async saveBrainDump(
    { id: lessonId, userId, topicId }: Lesson,
    checkedBrainDump: CheckedBrainDump,
  ): Promise<BrainDump> {
    const { lessonRepository, brainDumpRepository } = this.dependencies;
    const { checklist } = checkedBrainDump;
    const brainDump = await brainDumpRepository.create({
      userId,
      topicId,
      lessonId,
      scorePercent: calculateMatchPercent(countCovered(checklist), checklist.length),
      ...checkedBrainDump,
    });
    await lessonRepository.setBrainDump(lessonId, brainDump.id);
    return brainDump;
  }

  private async scheduleNextSteps(
    lesson: Lesson,
    { checklist, scorePercent }: BrainDump,
    questions: readonly QuestionContent[],
  ): Promise<void> {
    const { userRepository, topicRepository, planDayRepository } = this.dependencies;
    const { userId } = lesson;
    const { settings } = await userRepository.getById(userId);
    const topic = await topicRepository.getForUser(lesson.topicId, userId);
    const today = getCalendarDate(new Date(), settings.timeZone);
    const limits = {
      today,
      targetDate: topic.targetDate ?? undefined,
      dailyMinutes: settings.dailyMinutes,
    };
    await createQuestions(this.dependencies, { lesson, questions, checklist, limits });
    await completeDay(planDayRepository, { topic, lessonId: lesson.id, scorePercent, today });
    await recordActivity(this.dependencies, {
      userId,
      date: today,
      reviewsDone: 0,
      lessonsDone: 1,
    });
  }
}
