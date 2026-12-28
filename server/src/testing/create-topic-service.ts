import { PlanSizer } from '../core/planning/plan-sizer';
import { TopicPlanService } from '../modules/topics/topic-plan.service';
import { TopicService } from '../modules/topics/topic.service';
import { createReviewScheduler } from './create-review-scheduler';
import { FakeAttemptRepository } from './fake-attempt-repository';
import { FakeBrainDumpRepository } from './fake-brain-dump-repository';
import { FakeLessonRepository } from './fake-lesson-repository';
import { FakeLinkContentRepository } from './fake-link-content-repository';
import { FakePlanDayRepository } from './fake-plan-day-repository';
import { FakeQuestionRepository } from './fake-question-repository';
import { FakeTopicAnalysisRepository } from './fake-topic-analysis-repository';
import { FakeTopicRepository } from './fake-topic-repository';
import { FakeTransactionRunner } from './fake-transaction-runner';
import { FakeUserRepository } from './fake-user-repository';

interface TopicServiceWithFakes {
  readonly topicService: TopicService;
  readonly topicPlanService: TopicPlanService;
  readonly userRepository: FakeUserRepository;
  readonly analysisRepository: FakeTopicAnalysisRepository;
  readonly topicRepository: FakeTopicRepository;
  readonly planDayRepository: FakePlanDayRepository;
  readonly linkContentRepository: FakeLinkContentRepository;
  readonly lessonRepository: FakeLessonRepository;
  readonly brainDumpRepository: FakeBrainDumpRepository;
  readonly questionRepository: FakeQuestionRepository;
  readonly attemptRepository: FakeAttemptRepository;
}

export function createTopicServiceWithFakes(): TopicServiceWithFakes {
  const fakes = {
    userRepository: new FakeUserRepository(),
    analysisRepository: new FakeTopicAnalysisRepository(),
    topicRepository: new FakeTopicRepository(),
    planDayRepository: new FakePlanDayRepository(),
    linkContentRepository: new FakeLinkContentRepository(),
    lessonRepository: new FakeLessonRepository(),
    brainDumpRepository: new FakeBrainDumpRepository(),
    questionRepository: new FakeQuestionRepository(),
    attemptRepository: new FakeAttemptRepository(),
  };
  const dependencies = {
    ...fakes,
    planSizer: new PlanSizer(),
    reviewScheduler: createReviewScheduler(),
    transactionRunner: new FakeTransactionRunner(),
  };
  const topicService = new TopicService(dependencies);
  const topicPlanService = new TopicPlanService(dependencies);
  return { ...fakes, topicService, topicPlanService };
}
