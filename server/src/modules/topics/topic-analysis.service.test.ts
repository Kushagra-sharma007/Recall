import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { ANALYSIS_TIME_LIMIT_MS, INPUT_TYPE, TOPIC_MODE } from '../../common/constants/topics';
import {
  ExternalServiceError,
  NotFoundError,
  ValidationError,
} from '../../common/errors/http-errors';
import { PlanSizer } from '../../core/planning/plan-sizer';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import { createFakeExtractors } from '../../testing/fake-content-extractor';
import { FakeTopicAnalysisRepository } from '../../testing/fake-topic-analysis-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { NoSourcesFoundError } from '../topic-ai/no-sources-found-error';
import type { UserSettings } from '../users/user.repository';
import { TopicAnalysisService } from './topic-analysis.service';
import type { TargetDateCheck, TopicAnalysis } from './topic.types';

const SOURCE: SearchResult = {
  title: 'Generative AI',
  url: 'https://example.com/genai',
  content: 'Generative AI creates new content.',
};
const WHAT_IS_IT = { title: 'What is Generative AI', minutes: 15 };
const HOW_IT_WORKS = { title: 'How LLMs work', minutes: 20 };

interface TestSetup {
  settings?: Partial<UserSettings>;
  sources?: SearchResult[];
  generateJson?: () => Promise<unknown>;
  analysisRepository?: FakeTopicAnalysisRepository;
}

async function analyzeTopic(setup: TestSetup = {}): Promise<TopicAnalysis> {
  const aiAnswer = { subtopics: [WHAT_IS_IT, HOW_IT_WORKS] };
  const userRepository = new FakeUserRepository();
  const user = await userRepository.create({
    settings: { ...DEFAULT_SETTINGS, ...setup.settings },
  });
  const topicAnalysisService = new TopicAnalysisService({
    userRepository,
    analysisRepository: setup.analysisRepository ?? new FakeTopicAnalysisRepository(),
    searchProvider: {
      name: 'Fake search',
      search: () => Promise.resolve(setup.sources ?? [SOURCE]),
    },
    contentExtractors: createFakeExtractors(),
    llmProvider: { generateJson: setup.generateJson ?? (() => Promise.resolve(aiAnswer)) },
    planSizer: new PlanSizer(),
  });
  return topicAnalysisService.analyzeTopic(user.id, 'Generative AI');
}

describe('TopicAnalysisService.analyzeTopic', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-25T20:00:00Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('suggests a plan when the topic needs more than one day', async () => {
    await expect(analyzeTopic({ settings: { timeZone: 'UTC' } })).resolves.toEqual({
      analysisId: 'analysis-1',
      title: 'Generative AI',
      inputType: INPUT_TYPE.TOPIC,
      suggestedMode: TOPIC_MODE.PLAN,
      totalMinutes: 35,
      minutesPerDay: 20,
      suggestedDays: 2,
      endDate: '2026-12-26',
      subtopics: [WHAT_IS_IT, HOW_IT_WORKS],
      days: [
        { dayNumber: 1, minutes: 15, subtopics: [WHAT_IS_IT] },
        { dayNumber: 2, minutes: 20, subtopics: [HOW_IT_WORKS] },
      ],
    });
  });

  it('suggests a single lesson when the topic fits in the daily study time', async () => {
    await expect(analyzeTopic({ settings: { dailyMinutes: 45 } })).resolves.toMatchObject({
      suggestedMode: TOPIC_MODE.SINGLE_LESSON,
      suggestedDays: 1,
    });
  });

  it('starts the plan on the day it is for the learner', async () => {
    await expect(analyzeTopic({ settings: { timeZone: 'Asia/Kolkata' } })).resolves.toMatchObject({
      suggestedDays: 2,
      endDate: '2026-12-27',
    });
  });

  it('saves the subtopics for the learner, so the topic can be created from them', async () => {
    const analysisRepository = new FakeTopicAnalysisRepository();

    const { analysisId } = await analyzeTopic({ analysisRepository });

    await expect(analysisRepository.takeForUser(analysisId, '1')).resolves.toMatchObject({
      title: 'Generative AI',
      inputType: INPUT_TYPE.TOPIC,
      subtopics: [WHAT_IS_IT, HOW_IT_WORKS],
    });
  });

  it('throws a NoSourcesFoundError when no sources are found', async () => {
    await expect(analyzeTopic({ sources: [] })).rejects.toBeInstanceOf(NoSourcesFoundError);
  });

  it('stops waiting when the analysis takes longer than the time limit', async () => {
    const analysis = analyzeTopic({ generateJson: () => new Promise(() => undefined) });
    const check = expect(analysis).rejects.toBeInstanceOf(ExternalServiceError);

    await jest.advanceTimersByTimeAsync(ANALYSIS_TIME_LIMIT_MS);

    await check;
  });
});

describe('TopicAnalysisService.checkTargetDate', () => {
  const embeddings = { title: 'Embeddings', minutes: 10 };

  /** Checks the date for a 45 minute topic that starts on Dec 25 with 20 minutes a day. */
  async function checkTargetDate(targetDate: string, ownerId?: string): Promise<TargetDateCheck> {
    const userRepository = new FakeUserRepository();
    const analysisRepository = new FakeTopicAnalysisRepository();
    const user = await userRepository.create({
      settings: { ...DEFAULT_SETTINGS, dailyMinutes: 20, timeZone: 'UTC' },
    });
    const analysis = await analysisRepository.create({
      userId: ownerId ?? user.id,
      title: 'Generative AI',
      inputType: INPUT_TYPE.TOPIC,
      subtopics: [WHAT_IS_IT, HOW_IT_WORKS, embeddings],
    });
    const topicAnalysisService = new TopicAnalysisService({
      userRepository,
      analysisRepository,
      searchProvider: { name: 'Unused search', search: () => Promise.resolve([]) },
      contentExtractors: createFakeExtractors(),
      llmProvider: { generateJson: () => Promise.resolve({}) },
      planSizer: new PlanSizer(),
    });
    return topicAnalysisService.checkTargetDate(user.id, { analysisId: analysis.id, targetDate });
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-25T10:00:00Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('suggests nothing when the plan ends on the target date', async () => {
    await expect(checkTargetDate('2026-12-27')).resolves.toEqual({});
  });

  it('suggests the minutes per day that finish the plan on time', async () => {
    await expect(checkTargetDate('2026-12-26')).resolves.toEqual({
      fasterPlan: {
        minutesPerDay: 30,
        suggestedDays: 2,
        endDate: '2026-12-26',
        days: [
          { dayNumber: 1, minutes: 15, subtopics: [WHAT_IS_IT] },
          { dayNumber: 2, minutes: 30, subtopics: [HOW_IT_WORKS, embeddings] },
        ],
      },
    });
  });

  it('rejects a target date that is today', async () => {
    await expect(checkTargetDate('2026-12-25')).rejects.toBeInstanceOf(ValidationError);
  });

  it('does not check the analysis of another learner', async () => {
    await expect(checkTargetDate('2026-12-27', 'another-user')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
