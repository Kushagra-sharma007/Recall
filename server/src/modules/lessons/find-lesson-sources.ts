import { LINK_LESSON_CHARACTERS } from '../../common/constants/links';
import type { ISearchProvider, SearchResult } from '../../infrastructure/search/search-provider';
import { findSources } from '../topic-ai/find-sources';
import type { ILinkContentRepository } from '../topics/link-content.repository';
import type { Topic } from '../topics/topic.repository';
import type { LessonContent } from './lesson-content';
import type { LessonSource } from './lesson.types';

export interface FindLessonSourcesDependencies {
  readonly searchProvider: ISearchProvider;
  readonly linkContentRepository: ILinkContentRepository;
}

/** A lesson from a link is written only from the sections of that link. */
export async function findLessonSources(
  { searchProvider, linkContentRepository }: FindLessonSourcesDependencies,
  { id: topicId, title, sourceUrl }: Topic,
  { searchQuery, subtopics }: LessonContent,
): Promise<SearchResult[]> {
  if (!sourceUrl) {
    return findSources(searchProvider, searchQuery);
  }
  const { sections } = await linkContentRepository.getForTopic(topicId);
  const lessonSections = sections.filter((section) => subtopics.includes(section.title));
  const maxCharacters = Math.floor(LINK_LESSON_CHARACTERS / lessonSections.length);
  return lessonSections.map((section) => ({
    title,
    url: sourceUrl,
    content: `${section.title}\n${section.text.slice(0, maxCharacters)}`,
  }));
}

/** The links under a lesson. The sections of one page share the same link. */
export function listSourceLinks(sources: readonly SearchResult[]): LessonSource[] {
  const linksByUrl = new Map(sources.map(({ title, url }) => [url, { title, url }]));
  return [...linksByUrl.values()];
}
