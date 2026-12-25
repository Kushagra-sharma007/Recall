import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { ANALYSIS_TIME_LIMIT_MS, INPUT_TYPE, TOPIC_MODE } from '../../common/constants/topics';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { PlanSizer } from '../../core/planning/plan-sizer';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import { FakeTopicAnalysisRepository } from '../../testing/fake-topic-analysis-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { NoSourcesFoundError } from '../lessons/no-sources-found-error';
import type { UserSettings } from '../users/user.repository';
import { TopicAnalysisService } from './topic-analysis.service';
import type { TopicAnalysis } from './topic.types';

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
