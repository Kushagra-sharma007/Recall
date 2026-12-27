import { QUESTION_TYPE } from '../../common/constants/questions';
import { NotFoundError, ValidationError } from '../../common/errors/http-errors';
import { buildMcq, buildShortAnswer } from '../../testing/build-question';
import { createQuestionServiceWithFakes } from '../../testing/create-question-service';
import type { ShortAnswerContent } from './question.types';

const LEARNER_ID = '1';
const OTHER_LEARNER_ID = '2';
const MCQ_ID = 'question-1';
const SHORT_ANSWER_ID = 'question-2';

const NEW_CONTENT: ShortAnswerContent = {
  type: QUESTION_TYPE.SHORT_ANSWER,
  text: 'What is inference?',
  explanation: 'It happens after training.',
  modelAnswer: 'Using a trained model to answer.',
  answerPoints: ['Uses a trained model'],
};

/** A learner with an MCQ and a short answer question. */
async function setUpQuestions() {
  const questionServiceWithFakes = createQuestionServiceWithFakes();
  await questionServiceWithFakes.questionRepository.createMany([buildMcq(), buildShortAnswer()]);
  return questionServiceWithFakes;
}

describe('QuestionService stars', () => {
  it('stars a question and takes the star away again', async () => {
    const { questionService, questionRepository } = await setUpQuestions();

    await questionService.starQuestion(LEARNER_ID, MCQ_ID);
    expect(questionRepository.questions[0]?.isStarred).toBe(true);

    await questionService.unstarQuestion(LEARNER_ID, MCQ_ID);
    expect(questionRepository.questions[0]?.isStarred).toBe(false);
  });

  it('does not star the question of another learner', async () => {
    const { questionService, questionRepository } = await setUpQuestions();

    await expect(questionService.starQuestion(OTHER_LEARNER_ID, MCQ_ID)).rejects.toThrow(
      NotFoundError,
    );
    expect(questionRepository.questions[0]?.isStarred).toBeUndefined();
  });
});

describe('QuestionService.editQuestion', () => {
  it('changes the content but not the next review', async () => {
    const { questionService, questionRepository } = await setUpQuestions();
    const { reviewStep, nextReviewDate } = buildShortAnswer();

    await questionService.editQuestion(LEARNER_ID, SHORT_ANSWER_ID, NEW_CONTENT);

    expect(questionRepository.questions[1]).toMatchObject({
      ...NEW_CONTENT,
      reviewStep,
      nextReviewDate,
    });
  });

  it('does not turn an MCQ into a short answer', async () => {
    const { questionService, questionRepository } = await setUpQuestions();

    await expect(questionService.editQuestion(LEARNER_ID, MCQ_ID, NEW_CONTENT)).rejects.toThrow(
      ValidationError,
    );
    expect(questionRepository.questions[0]).toMatchObject(buildMcq());
  });

  it('does not edit the question of another learner', async () => {
    const { questionService } = await setUpQuestions();

    await expect(
      questionService.editQuestion(OTHER_LEARNER_ID, SHORT_ANSWER_ID, NEW_CONTENT),
    ).rejects.toThrow(NotFoundError);
  });
});

describe('QuestionService.deleteQuestion', () => {
  it('deletes only the chosen question', async () => {
    const { questionService, questionRepository } = await setUpQuestions();

    await questionService.deleteQuestion(LEARNER_ID, MCQ_ID);

    expect(questionRepository.questions).toMatchObject([{ id: SHORT_ANSWER_ID }]);
  });

  it('does not delete the question of another learner', async () => {
    const { questionService, questionRepository } = await setUpQuestions();

    await expect(questionService.deleteQuestion(OTHER_LEARNER_ID, MCQ_ID)).rejects.toThrow(
      NotFoundError,
    );
    expect(questionRepository.questions).toHaveLength(2);
  });
});
