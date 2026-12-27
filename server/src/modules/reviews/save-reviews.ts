import { getCalendarDate } from '../../common/utils/calendar-date';
import type { ReviewScheduler } from '../../core/scheduling/review-scheduler';
import { recordActivity, type RecordActivityDependencies } from '../activity/record-activity';
import { addUpPlannedMinutes, type ScheduledQuestion } from '../questions/planned-minutes';
import type { Question } from '../questions/question';
import type { IQuestionRepository } from '../questions/question.repository';
import { toQuestion } from '../questions/to-question';
import type { ITopicRepository } from '../topics/topic.repository';
import type { EvaluatedAnswer } from './answer-evaluator';
import type { IAttemptRepository } from './attempt.repository';
import type { ReviewResult } from './review.types';

export interface SaveReviewsDependencies extends RecordActivityDependencies {
  readonly topicRepository: ITopicRepository;
  readonly questionRepository: IQuestionRepository;
  readonly attemptRepository: IAttemptRepository;
  readonly reviewScheduler: ReviewScheduler;
}

/** Saves the answers and gives every question its next review date. Runs in a transaction. */
export async function saveReviews(
  dependencies: SaveReviewsDependencies,
  userId: string,
  answers: readonly EvaluatedAnswer[],
): Promise<ReviewResult[]> {
  const { userRepository, topicRepository, questionRepository, reviewScheduler } = dependencies;
  const { settings } = await userRepository.getById(userId);
  const today = getCalendarDate(new Date(), settings.timeZone);
  const topics = await topicRepository.getAllForUser(userId);
  const laterQuestions: ScheduledQuestion[] = await questionRepository.getScheduledAfter(
    userId,
    today,
  );
  const results: ReviewResult[] = [];
  let reviewsDone = 0;
  for (const { answer, question } of await findCurrentQuestions(
    questionRepository,
    userId,
    answers,
  )) {
    // The same answer can arrive twice, and only the first one changes the date.
    if (question.isDue(today)) {
      const topic = topics.find(({ id }) => id === question.topicId);
      question.applyGrade(answer.grade, reviewScheduler, {
        today,
        targetDate: topic?.targetDate ?? undefined,
        dailyMinutes: settings.dailyMinutes,
        plannedMinutes: addUpPlannedMinutes(laterQuestions),
      });
      laterQuestions.push(question);
      await saveReview(dependencies, userId, { answer, question });
      reviewsDone += 1;
    }
    results.push(toReviewResult(answer, question));
  }
  if (reviewsDone > 0) {
    await recordActivity(dependencies, { userId, date: today, reviewsDone, lessonsDone: 0 });
  }
  return results;
}

interface AnsweredQuestion {
  readonly answer: EvaluatedAnswer;
  readonly question: Question;
}

/** Reads the questions again, because they can change or be deleted while the AI checks. */
async function findCurrentQuestions(
  questionRepository: IQuestionRepository,
  userId: string,
  answers: readonly EvaluatedAnswer[],
): Promise<AnsweredQuestion[]> {
  const ids = answers.map((answer) => answer.question.id);
  const questions = (await questionRepository.getManyForUser(ids, userId)).map(toQuestion);
  return answers.flatMap((answer) => {
    const question = questions.find(({ id }) => id === answer.question.id);
    return question === undefined ? [] : [{ answer, question }];
  });
}

async function saveReview(
  { questionRepository, attemptRepository }: SaveReviewsDependencies,
  userId: string,
  { answer, question }: AnsweredQuestion,
): Promise<void> {
  await questionRepository.saveReviewState(question.id, question.getReviewState());
  await attemptRepository.create({
    userId,
    topicId: question.topicId,
    questionId: question.id,
    answer: answer.answer,
    grade: answer.grade,
    matchPercent: answer.matchPercent,
    nextReviewDate: question.nextReviewDate,
  });
}

function toReviewResult(answer: EvaluatedAnswer, question: Question): ReviewResult {
  return {
    questionId: question.id,
    grade: answer.grade,
    matchPercent: answer.matchPercent,
    missingPoints: answer.missingPoints,
    isApproximate: answer.isApproximate,
    explanation: question.explanation,
    ...question.getSolution(),
    recommendedDate: question.nextReviewDate,
  };
}
