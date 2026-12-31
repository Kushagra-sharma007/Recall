import {
  SUBTOPIC_COUNT,
  SUBTOPIC_MINUTES,
  SUBTOPIC_TITLE_MAX_WORDS,
} from '../../common/constants/topics';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import { formatTopicAndSources, TOPIC_RULES } from '../topic-ai/topic-prompt-parts';

export function buildSubtopicsPrompt(topic: string, sources: readonly SearchResult[]): string {
  return [
    'You are planning how a beginner studies the topic in <topic>. The web pages in <sources> show what it covers.',
    ...TOPIC_RULES,
    'If it is a learning topic, break it into subtopics that are studied one after another.',
    'Answer with JSON only, in exactly this shape:',
    '{ "subtopics": [{ "title": string, "minutes": number }] }',
    `- subtopics: ${String(SUBTOPIC_COUNT.MIN)} to ${String(SUBTOPIC_COUNT.MAX)}, from the basics to the advanced parts, without repeating anything.`,
    '- Use only as many as the topic needs: 1 to 3 for a narrow topic such as "React useEffect", 8 or more for a broad subject such as "System design".',
    `- title: short and clear, at most ${String(SUBTOPIC_TITLE_MAX_WORDS)} words.`,
    `- minutes: a whole number from ${String(SUBTOPIC_MINUTES.MIN)} to ${String(SUBTOPIC_MINUTES.MAX)}, the time a beginner needs to study the subtopic.`,
    '',
    formatTopicAndSources(topic, sources),
  ].join('\n');
}
