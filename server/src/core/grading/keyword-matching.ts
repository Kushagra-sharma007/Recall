import { KEYWORD_MATCH, WORD_ENDINGS } from '../../common/constants/grading';
import { calculateMatchPercent } from './grading-rules';

const WORD_SEPARATOR = /[^\p{L}\p{M}\p{N}]+/u;

/** A rough check for when the AI cannot compare the meaning: the text has enough words of the point. */
export function hasKeywordsOf(point: string, text: string): boolean {
  const keywords = getKeywords(point);
  if (keywords.length === 0) {
    return false;
  }
  const textWords = getKeywords(text);
  const foundKeywords = keywords.filter((keyword) =>
    textWords.some((word) => isSameWord(word, keyword)),
  );
  return calculateMatchPercent(foundKeywords.length, keywords.length) >= KEYWORD_MATCH.MIN_PERCENT;
}

// Short words such as "the" and "is" say nothing about the point.
function getKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .split(WORD_SEPARATOR)
    .filter((word) => word.length >= KEYWORD_MATCH.MIN_WORD_LENGTH);
}

/** Also true for another ending of the same word, such as "prompt" and "prompts". */
function isSameWord(first: string, second: string): boolean {
  return first === second || hasOtherEnding(first, second) || hasOtherEnding(second, first);
}

function hasOtherEnding(longerWord: string, word: string): boolean {
  return longerWord.startsWith(word) && WORD_ENDINGS.includes(longerWord.slice(word.length));
}
