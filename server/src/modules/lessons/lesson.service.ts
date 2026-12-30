import { LESSON_TIME_LIMIT_MS } from '../../common/constants/ai';
import { ERROR_CODE } from '../../common/constants/error-codes';
import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { ConflictError, ExternalServiceError } from '../../common/errors/http-errors';
import type { CalendarDate } from '../../common/utils/calendar-date';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import { toBrainDumpResult } from '../brain-dumps/brain-dump-result';
import type { IBrainDumpRepository } from '../brain-dumps/brain-dump.repository';
import type { IQuestionRepository } from '../questions/question.repository';
import { getPlanDayStatus } from '../topics/plan-day-status';
import type { IPlanDayRepository, PlanDay } from '../topics/plan-day.repository';
import type { ITopicRepository, Topic } from '../topics/topic.repository';
import { getLearnerToday } from '../users/learner-today';
import type { IUserRepository } from '../users/user.repository';
import {
  findLessonSources,
  type FindLessonSourcesDependencies,
  listSourceLinks,
} from './find-lesson-sources';
import { generateLesson } from './generate-lesson';
import { getLessonContent, type OtherDays } from './lesson-content';
import type { LessonRecord } from './lesson.model';
import type { ILessonRepository, Lesson } from './lesson.repository';
import type { LessonDetail, OpenLessonRequest } from './lesson.types';

export interface ILessonService {
  /** The lesson of a plan day. It is written and saved the first time it is opened. */
  openLesson(userId: string, request: OpenLessonRequest): Promise<LessonDetail>;
}

export interface LessonServiceDependencies extends FindLessonSourcesDependencies {
  readonly userRepository: IUserRepository;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly lessonRepository: ILessonRepository;
  readonly brainDumpRepository: IBrainDumpRepository;
  readonly questionRepository: IQuestionRepository;
  readonly llmProvider: ILLMProvider;
  readonly transactionRunner: ITransactionRunner;
}

type WrittenLesson = Omit<LessonRecord, 'userId' | 'topicId' | 'brainDumpId'>;

export class LessonService implements ILessonService {
  constructor(private readonly dependencies: LessonServiceDependencies) {}

  async openLesson(
    userId: string,
    { topicId, dayNumber }: OpenLessonRequest,
  ): Promise<LessonDetail> {
    const { userRepository, topicRepository, planDayRepository } = this.dependencies;
    const topic = await topicRepository.getForUser(topicId, userId);
    const day = await planDayRepository.getDay(topicId, dayNumber);
    if (day.lessonId !== undefined) {
      return this.getSavedLesson(day.lessonId, userId);
    }
    const { today } = await getLearnerToday(userRepository, userId);
    ensureDayIsUnlocked(day, today);
    const writtenLesson = await this.writeLesson(topic, day);
    return toLessonDetail(await this.saveLesson(topic, day, writtenLesson));
  }

  private async getSavedLesson(lessonId: string, userId: string): Promise<LessonDetail> {
    const { lessonRepository, brainDumpRepository, questionRepository } = this.dependencies;
    const lesson = await lessonRepository.getForUser(lessonId, userId);
    if (lesson.brainDumpId === undefined) {
      return toLessonDetail(lesson);
    }
    const brainDump = await brainDumpRepository.getForUser(lesson.brainDumpId, userId);
    const questions = await questionRepository.getForLesson(lessonId);
    return { ...toLessonDetail(lesson), brainDump: toBrainDumpResult(brainDump, questions) };
  }

  private writeLesson(topic: Topic, day: PlanDay): Promise<WrittenLesson> {
    return withTimeLimit(
      this.writeLessonFromSources(topic, day),
      LESSON_TIME_LIMIT_MS,
      new ExternalServiceError('Lesson', 'this is taking too long, please try again'),
    );
  }

  private async writeLessonFromSources(topic: Topic, day: PlanDay): Promise<WrittenLesson> {
    const content = getLessonContent(topic, day);
    const sources = await findLessonSources(this.dependencies, topic, content);
    const lesson = await generateLesson(
      this.dependencies.llmProvider,
      { ...content, ...(await this.getOtherDays(day)) },
      sources,
    );
    return {
      title: content.title,
      ...lesson,
      sources: listSourceLinks(sources),
    };
  }

  private async getOtherDays({ topicId, dayNumber }: PlanDay): Promise<OtherDays> {
    const { planDayRepository, lessonRepository } = this.dependencies;
    const lessons = await lessonRepository.getForTopic(topicId);
    const days = await planDayRepository.getForTopics([topicId]);
    return {
      learnedKeyPoints: lessons.flatMap((lesson) => lesson.keyPoints),
      laterSubtopics: days
        .filter((day) => day.dayNumber > dayNumber)
        .flatMap((day) => day.subtopics.map((subtopic) => subtopic.title)),
    };
  }

  private saveLesson(topic: Topic, plannedDay: PlanDay, lesson: WrittenLesson): Promise<Lesson> {
    const { planDayRepository, lessonRepository, transactionRunner } = this.dependencies;
    const { id: topicId, userId } = topic;
    return transactionRunner.run(async () => {
      // The day can be open in two tabs at once, and only the lesson that is saved first is kept.
      const day = await planDayRepository.getDay(topicId, plannedDay.dayNumber);
      if (day.id !== plannedDay.id) {
        throw new ConflictError('Your plan has changed. Please open the lesson again');
      }
      if (day.lessonId !== undefined) {
        return lessonRepository.getForUser(day.lessonId, userId);
      }
      const savedLesson = await lessonRepository.create({ userId, topicId, ...lesson });
      await planDayRepository.setLesson(day.id, savedLesson.id);
      return savedLesson;
    });
  }
}

function ensureDayIsUnlocked(day: PlanDay, today: CalendarDate): void {
  if (getPlanDayStatus(day, today) === PLAN_DAY_STATUS.LOCKED) {
    throw new ConflictError(`Day ${day.dayNumber} is not open yet`, ERROR_CODE.DAY_LOCKED);
  }
}

function toLessonDetail(lesson: Lesson): LessonDetail {
  const { id, title, overview, keyPoints, example, commonMistakes, sources } = lesson;
  return { lessonId: id, title, overview, keyPoints, example, commonMistakes, sources };
}
