import { LESSON_COMMON_MISTAKES, LESSON_KEY_POINTS } from '../../common/constants/ai';
import type { SearchResult } from '../../infrastructure/search/search-provider';

export function buildLessonPrompt(topic: string, sources: readonly SearchResult[]): string {
  return [
    `You are writing a short study lesson about: "${topic}".`,
    'Use ONLY the facts in the sources below. Do not add facts that are not in them.',
    'Answer with JSON only, in exactly this shape:',
    '{ "overview": string, "keyPoints": string[], "example": string, "commonMistakes": string[] }',
    `- overview: 2 or 3 plain sentences for a beginner.`,
    `- keyPoints: ${String(LESSON_KEY_POINTS.MIN)} to ${String(LESSON_KEY_POINTS.MAX)} short facts the learner must remember, one sentence each.`,
    '- example: one everyday example that makes the idea concrete.',
    `- commonMistakes: ${String(LESSON_COMMON_MISTAKES.MIN)} to ${String(LESSON_COMMON_MISTAKES.MAX)} common misunderstandings, one sentence each.`,
    '',
    'Sources:',
    ...sources.map((source, index) => `[${String(index + 1)}] ${source.title}\n${source.content}`),
  ].join('\n');
}
