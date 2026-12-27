import { QUESTION_TYPE } from '../../common/constants/questions';
import type { ShortAnswerContent } from './question.types';

const GAP = '_____';
const WORDS = /[\p{L}\p{M}\p{N}]+/gu;

/** A question made without the AI: the longest word of the key point is left out. */
export function buildGapQuestion(keyPoint: string): ShortAnswerContent {
  const missingWord = getLongestWord(keyPoint);
  return {
    type: QUESTION_TYPE.SHORT_ANSWER,
    text: `Fill in the missing word: ${keyPoint.replaceAll(missingWord, GAP)}`,
    modelAnswer: missingWord,
    answerPoints: [missingWord],
    explanation: keyPoint,
  };
}

function getLongestWord(text: string): string {
  const words: string[] = text.match(WORDS) ?? [text];
  return words.reduce((longest, word) => (word.length > longest.length ? word : longest));
}
