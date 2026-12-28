import { SUBTOPIC_MINUTES, SUBTOPIC_TITLE_MAX_WORDS } from '../../common/constants/topics';
import {
  formatTopicAndSources,
  type PromptSource,
  TOPIC_RULES,
} from '../topic-ai/topic-prompt-parts';

export function buildSectionsPrompt(
  contentTitle: string,
  excerpts: readonly PromptSource[],
): string {
  return [
    'You are planning how a beginner studies a web page or a video. <topic> has its title, and <sources> has its sections in order, each with a number and the start of its text.',
    ...TOPIC_RULES,
    'If it is a learning topic, name every section.',
    'Answer with JSON only, in exactly this shape:',
    '{ "sections": [{ "number": number, "title": string, "minutes": number }] }',
    `- sections: exactly ${String(excerpts.length)}, one for every number in <sources>, in the same order.`,
    `- title: in English, says what the section teaches, at most ${String(SUBTOPIC_TITLE_MAX_WORDS)} words, different for every section.`,
    `- minutes: a whole number from ${String(SUBTOPIC_MINUTES.MIN)} to ${String(SUBTOPIC_MINUTES.MAX)}, the time a beginner needs to study the section.`,
    '',
    formatTopicAndSources(contentTitle, excerpts),
  ].join('\n');
}
