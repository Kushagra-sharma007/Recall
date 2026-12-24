import { LESSON_COMMON_MISTAKES, LESSON_KEY_POINTS } from '../../common/constants/ai';
import type { SearchResult } from '../../infrastructure/search/search-provider';

const LEARNING_TOPIC_RULES = [
  'First decide whether the topic is something a person can learn about.',
  '- Not a learning topic: a request to entertain, to chat or to do a task, such as "give me a funny joke" or "write my leave email".',
  '- A learning topic: a subject, a skill or a question to understand, such as "How stand-up comedy works".',
  '- When in doubt, treat it as a learning topic.',
  'If it is not a learning topic, answer only with: { "isLearningTopic": false }',
];

export function buildLessonPrompt(topic: string, sources: readonly SearchResult[]): string {
  return [
    `You are writing a short study lesson about: "${topic}".`,
    ...LEARNING_TOPIC_RULES,
    'If it is a learning topic, write the lesson.',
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
