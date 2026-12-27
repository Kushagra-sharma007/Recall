import { PlanSizer } from '../core/planning/plan-sizer';
import { TopicService } from '../modules/topics/topic.service';
import { FakeAttemptRepository } from './fake-attempt-repository';
import { FakeBrainDumpRepository } from './fake-brain-dump-repository';
import { FakeLessonRepository } from './fake-lesson-repository';
import { FakePlanDayRepository } from './fake-plan-day-repository';
import { FakeQuestionRepository } from './fake-question-repository';
import { FakeTopicAnalysisRepository } from './fake-topic-analysis-repository';
import { FakeTopicRepository } from './fake-topic-repository';
import { FakeTransactionRunner } from './fake-transaction-runner';
import { FakeUserRepository } from './fake-user-repository';

interface TopicServiceWithFakes {
  readonly topicService: TopicService;
  readonly userRepository: FakeUserRepository;
  readonly analysisRepository: FakeTopicAnalysisRepository;
  readonly topicRepository: FakeTopicRepository;
  readonly planDayRepository: FakePlanDayRepository;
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
    lessonRepository: new FakeLessonRepository(),
    brainDumpRepository: new FakeBrainDumpRepository(),
    questionRepository: new FakeQuestionRepository(),
    attemptRepository: new FakeAttemptRepository(),
  };
  const topicService = new TopicService({
    ...fakes,
    planSizer: new PlanSizer(),
    transactionRunner: new FakeTransactionRunner(),
  });
  return { ...fakes, topicService };
}
