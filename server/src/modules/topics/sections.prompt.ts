import { SUBTOPIC_TITLE_MAX_WORDS } from '../../common/constants/topics';
import {
  formatTopicAndSources,
  type PromptSource,
  TOPIC_RULES,
} from '../topic-ai/topic-prompt-parts';

/** Without these the AI finds something to study in every song, such as its lyrics. */
const LINK_RULES = [
  'Judge the page or the video by what it was made for, not by what someone could study about it.',
  '- Not a learning topic, without any doubt: a song, a music video, a film, a trailer, a comedy clip, a vlog, a video of someone playing a game, a shop or a product page.',
  '- A learning topic: a lesson, a tutorial, a talk, documentation or an article that explains something, also when it is about music, films or games, such as "How to play the guitar".',
];

export function buildSectionsPrompt(
  contentTitle: string,
  excerpts: readonly PromptSource[],
): string {
  return [
    'You are planning how a beginner studies a web page or a video. <topic> has its title, and <sources> has its sections in order, each with a number and the start of its text.',
    ...TOPIC_RULES,
    ...LINK_RULES,
    'If it is a learning topic, name every section.',
    'Answer with JSON only, in exactly this shape:',
    '{ "sections": [{ "number": number, "title": string }] }',
    `- sections: exactly ${String(excerpts.length)}, one for every number in <sources>, in the same order.`,
    `- title: in English, says what the section teaches, at most ${String(SUBTOPIC_TITLE_MAX_WORDS)} words, different for every section.`,
    '',
    formatTopicAndSources(contentTitle, excerpts),
  ].join('\n');
}
