import { LINK_CHARACTERS_PER_MINUTE, LINK_EXCERPT_CHARACTERS } from '../../common/constants/links';
import { SUBTOPIC_MINUTES } from '../../common/constants/topics';
import type { Subtopic } from '../../core/planning/plan-sizer';
import type { ContentSection } from '../../core/planning/split-into-sections';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import { NotLearningTopicError } from '../topic-ai/not-learning-topic-error';
import { buildSectionsPrompt } from './sections.prompt';
import { sectionsAnswerSchema } from './topic.validation';

/** Asks the AI for a title of every section. The study time follows from its length. */
export async function nameSections(
  llm: ILLMProvider,
  contentTitle: string,
  sections: readonly ContentSection[],
): Promise<Subtopic[]> {
  const excerpts = sections.map(({ title = '', text }) => ({
    title,
    content: text.slice(0, LINK_EXCERPT_CHARACTERS),
  }));
  const prompt = buildSectionsPrompt(contentTitle, excerpts);
  const answer = await generateStructured(llm, prompt, sectionsAnswerSchema);
  if ('isLearningTopic' in answer) {
    throw new NotLearningTopicError();
  }
  const usedTitles = new Set<string>();
  return sections.map((section, index) => {
    const named = answer.sections.find(({ number }) => number === index + 1);
    const title = named?.title ?? section.title ?? `Part ${String(index + 1)}`;
    // The title finds the text of a section again, so it is used only once.
    const uniqueTitle = usedTitles.has(title) ? `${title} (part ${String(index + 1)})` : title;
    usedTitles.add(uniqueTitle);
    return { title: uniqueTitle, minutes: getStudyMinutes(section.text) };
  });
}

/** The AI gave far too many minutes to short sections, so the length of the text decides. */
function getStudyMinutes(text: string): number {
  const minutes = Math.round(text.length / LINK_CHARACTERS_PER_MINUTE);
  return Math.min(Math.max(minutes, SUBTOPIC_MINUTES.MIN), SUBTOPIC_MINUTES.MAX);
}
