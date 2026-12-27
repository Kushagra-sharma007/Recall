import {
  OPTION_LETTERS,
  QUESTION_TYPE,
  QUESTION_WRITING_TIME_LIMIT_MS,
} from '../../common/constants/questions';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import { logOrRethrowProviderError } from '../../infrastructure/log-or-rethrow-provider-error';
import { buildGapQuestion } from './gap-question';
import { buildQuestionsPrompt } from './question.prompt';
import type { McqContent, QuestionContent } from './question.types';
import {
  buildQuestionsAnswerSchema,
  type McqAnswer,
  type QuestionAnswer,
} from './question.validation';

interface LessonToAskAbout {
  title: string;
  keyPoints: readonly string[];
}

/** One question per key point, in the same order. When the AI cannot write them, code makes them. */
export async function writeQuestions(
  llm: ILLMProvider,
  lesson: LessonToAskAbout,
): Promise<QuestionContent[]> {
  try {
    return await withTimeLimit(
      writeWithAi(llm, lesson),
      QUESTION_WRITING_TIME_LIMIT_MS,
      new ExternalServiceError('AI', 'writing the questions took too long'),
    );
  } catch (error) {
    logOrRethrowProviderError(error);
    return lesson.keyPoints.map((keyPoint) => buildGapQuestion(keyPoint));
  }
}

async function writeWithAi(
  llm: ILLMProvider,
  { title, keyPoints }: LessonToAskAbout,
): Promise<QuestionContent[]> {
  const { questions } = await generateStructured(
    llm,
    buildQuestionsPrompt(title, keyPoints),
    buildQuestionsAnswerSchema(keyPoints.length),
  );
  return questions.map(toQuestionContent);
}

function toQuestionContent(answer: QuestionAnswer): QuestionContent {
  return answer.type === QUESTION_TYPE.MCQ ? toMcqContent(answer) : answer;
}

function toMcqContent(answer: McqAnswer): McqContent {
  const { type, text, correctOption, wrongOptions, explanation } = answer;
  // In alphabetical order, so the place of an option says nothing about whether it is correct.
  const optionTexts = [correctOption, ...wrongOptions].sort((first, second) =>
    first.localeCompare(second),
  );
  return {
    type,
    text,
    options: optionTexts.map((optionText, index) => ({
      optionId: OPTION_LETTERS.charAt(index),
      text: optionText,
    })),
    correctOptionId: OPTION_LETTERS.charAt(optionTexts.indexOf(correctOption)),
    explanation,
  };
}
