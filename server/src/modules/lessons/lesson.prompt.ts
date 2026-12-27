import {
  LESSON_COMMON_MISTAKES,
  LESSON_KEY_POINTS,
  LESSON_MAX_WORDS,
} from '../../common/constants/ai';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import { formatTopicAndSources, TOPIC_RULES } from './topic-prompt-parts';

export function buildLessonPrompt(topic: string, sources: readonly SearchResult[]): string {
  return [
    'You are writing a short study lesson about the topic in <topic>, from the web pages in <sources>.',
    ...TOPIC_RULES,
    'If it is a learning topic, write the lesson.',
    'Use ONLY the facts in the sources. Do not add facts that are not in them.',
    'Answer with JSON only, in exactly this shape:',
    '{ "overview": string, "keyPoints": string[], "example": string, "commonMistakes": string[] }',
    `- overview: 2 or 3 plain sentences for a beginner, at most ${String(LESSON_MAX_WORDS.PARAGRAPH)} words in total.`,
    `- keyPoints: ${String(LESSON_KEY_POINTS.MIN)} to ${String(LESSON_KEY_POINTS.MAX)} short facts the learner must remember, one sentence each, at most ${String(LESSON_MAX_WORDS.SENTENCE)} words per sentence.`,
    `- example: one everyday example that makes the idea concrete, at most ${String(LESSON_MAX_WORDS.PARAGRAPH)} words.`,
    `- commonMistakes: ${String(LESSON_COMMON_MISTAKES.MIN)} to ${String(LESSON_COMMON_MISTAKES.MAX)} common misunderstandings, one sentence each, at most ${String(LESSON_MAX_WORDS.SENTENCE)} words per sentence.`,
    '',
    formatTopicAndSources(topic, sources),
  ].join('\n');
}
