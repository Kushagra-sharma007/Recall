import { QUESTION_TYPE, QUESTION_WRITING_TIME_LIMIT_MS } from '../../common/constants/questions';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { writeQuestions } from './write-questions';

const LESSON = {
  title: 'What is Generative AI',
  keyPoints: ['LLMs predict the next word', 'Training and inference are different'],
};

const MCQ = {
  type: QUESTION_TYPE.MCQ,
  text: 'What does an LLM predict?',
  correctOption: 'The next word',
  wrongOptions: ['A picture', 'The weather', 'Nothing'],
  explanation: 'It writes one word after another.',
};

const SHORT_ANSWER = {
  type: QUESTION_TYPE.SHORT_ANSWER,
  text: 'How do training and inference differ?',
  modelAnswer: 'Training builds the model and inference uses it.',
  answerPoints: ['Training builds the model', 'Inference uses the model'],
  explanation: 'They are two different steps.',
};

const GAP_QUESTIONS = [{ modelAnswer: 'predict' }, { modelAnswer: 'inference' }];

describe('writeQuestions', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('returns the questions of the AI, with the options in alphabetical order', async () => {
    const generateJson = jest.fn(() => Promise.resolve({ questions: [MCQ, SHORT_ANSWER] }));

    await expect(writeQuestions({ generateJson }, LESSON)).resolves.toEqual([
      {
        type: QUESTION_TYPE.MCQ,
        text: MCQ.text,
        options: [
          { optionId: 'A', text: 'A picture' },
          { optionId: 'B', text: 'Nothing' },
          { optionId: 'C', text: 'The next word' },
          { optionId: 'D', text: 'The weather' },
        ],
        correctOptionId: 'C',
        explanation: MCQ.explanation,
      },
      SHORT_ANSWER,
    ]);
  });

  it.each([
    ['too few questions', [MCQ]],
    ['the same option twice', [{ ...MCQ, wrongOptions: ['a', 'b', 'the next WORD'] }, MCQ]],
    ['an answer without points', [MCQ, { ...SHORT_ANSWER, answerPoints: [] }]],
  ])('makes the questions without the AI when it keeps answering %s', async (_case, questions) => {
    const generateJson = jest.fn(() => Promise.resolve({ questions }));

    await expect(writeQuestions({ generateJson }, LESSON)).resolves.toMatchObject(GAP_QUESTIONS);

    expect(generateJson).toHaveBeenCalledTimes(2);
  });

  it('makes the questions without the AI when it fails', async () => {
    const generateJson = jest.fn(() => Promise.reject(new ExternalServiceError('AI', 'busy')));

    await expect(writeQuestions({ generateJson }, LESSON)).resolves.toMatchObject(GAP_QUESTIONS);
  });

  it('makes the questions without the AI when it takes too long', async () => {
    jest.useFakeTimers();
    const generateJson = jest.fn(() => new Promise(() => undefined));
    const check = expect(writeQuestions({ generateJson }, LESSON)).resolves.toMatchObject(
      GAP_QUESTIONS,
    );

    await jest.advanceTimersByTimeAsync(QUESTION_WRITING_TIME_LIMIT_MS);

    await check;
  });
});
