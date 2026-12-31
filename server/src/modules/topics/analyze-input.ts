import { TOPIC_MAX_LENGTH } from '../../common/constants/ai';
import { LINK_MIN_CHARACTERS } from '../../common/constants/links';
import { INPUT_TYPE, type LinkInputType } from '../../common/constants/topics';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { splitIntoSections } from '../../core/planning/split-into-sections';
import type {
  ExtractedContent,
  IContentExtractor,
} from '../../infrastructure/extractors/content-extractor';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider } from '../../infrastructure/search/search-provider';
import { findSources } from '../topic-ai/find-sources';
import { generateSubtopics } from './generate-subtopics';
import { getLinkType, parseLink } from './link';
import { LinkNotReadableError } from './link-not-readable-error';
import { nameSections } from './name-sections';
import type { NewTopicAnalysis } from './topic-analysis.repository';

export interface AnalyzeInputDependencies {
  readonly searchProvider: ISearchProvider;
  readonly llmProvider: ILLMProvider;
  readonly contentExtractors: Readonly<Record<LinkInputType, IContentExtractor>>;
}

type AnalyzedInput = Omit<NewTopicAnalysis, 'userId'>;

/** Breaks a topic into subtopics, or the content of a link into its sections. */
export function analyzeInput(
  dependencies: AnalyzeInputDependencies,
  input: string,
): Promise<AnalyzedInput> {
  const url = parseLink(input);
  return url ? analyzeLink(dependencies, url) : analyzeTopic(dependencies, input);
}

async function analyzeTopic(
  { searchProvider, llmProvider }: AnalyzeInputDependencies,
  topic: string,
): Promise<AnalyzedInput> {
  const sources = await findSources(searchProvider, topic);
  const subtopics = await generateSubtopics(llmProvider, topic, sources);
  return { title: topic, inputType: INPUT_TYPE.TOPIC, subtopics };
}

async function analyzeLink(
  { contentExtractors, llmProvider }: AnalyzeInputDependencies,
  url: URL,
): Promise<AnalyzedInput> {
  const inputType = getLinkType(url);
  const content = await readLink(contentExtractors[inputType], url);
  const title = content.title.slice(0, TOPIC_MAX_LENGTH);
  const sections = splitIntoSections(content.blocks);
  const subtopics = await nameSections(llmProvider, title, sections);
  return {
    title,
    inputType,
    sourceUrl: url.href,
    subtopics,
    sections: subtopics.map((subtopic, index) => ({
      title: subtopic.title,
      text: sections[index]?.text ?? '',
    })),
  };
}

async function readLink(extractor: IContentExtractor, url: URL): Promise<ExtractedContent> {
  const content = await extractContent(extractor, url);
  const length = content.blocks.reduce((total, block) => total + block.text.length, 0);
  if (length < LINK_MIN_CHARACTERS) {
    throw new LinkNotReadableError();
  }
  return content;
}

async function extractContent(extractor: IContentExtractor, url: URL): Promise<ExtractedContent> {
  try {
    return await extractor.extract(url);
  } catch (error) {
    if (!(error instanceof ExternalServiceError)) {
      throw error;
    }
    console.error(error.message);
    throw new LinkNotReadableError();
  }
}
