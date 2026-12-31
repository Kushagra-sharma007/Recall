import { LINK_LESSON_CHARACTERS } from '../../common/constants/links';
import { FakeLinkContentRepository } from '../../testing/fake-link-content-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { findLessonSources, listSourceLinks } from './find-lesson-sources';

const LINK = 'https://example.com/docker';
const CONTENT = { title: '', topic: '', searchQuery: 'Docker: Images' };

async function setUpTopic(sourceUrl?: string) {
  const search = jest.fn(() =>
    Promise.resolve([{ title: 'Docs', url: 'https://docs.example.com', content: 'Images.' }]),
  );
  const linkContentRepository = new FakeLinkContentRepository();
  const topic = await new FakeTopicRepository().create({ title: 'Docker', sourceUrl });
  await linkContentRepository.create({
    topicId: topic.id,
    sections: [
      { title: 'Images', text: 'An image is a template.' },
      { title: 'Containers', text: 'c'.repeat(LINK_LESSON_CHARACTERS) },
    ],
  });
  const dependencies = {
    searchProvider: { name: 'Fake search', search },
    linkContentRepository,
  };
  return { topic, dependencies, search };
}

describe('findLessonSources', () => {
  it('uses only the sections of the day for a link, without a search', async () => {
    const { topic, dependencies, search } = await setUpTopic(LINK);

    const sources = await findLessonSources(dependencies, topic, {
      ...CONTENT,
      subtopics: ['Images'],
    });

    expect(sources).toEqual([
      { title: 'Docker', url: LINK, content: 'Images\nAn image is a template.' },
    ]);
    expect(search).not.toHaveBeenCalled();
  });

  it('shares the room in the prompt between the sections', async () => {
    const { topic, dependencies } = await setUpTopic(LINK);

    const sources = await findLessonSources(dependencies, topic, {
      ...CONTENT,
      subtopics: ['Images', 'Containers'],
    });

    expect(sources[1]?.content).toHaveLength('Containers\n'.length + LINK_LESSON_CHARACTERS / 2);
  });

  it('searches for a topic', async () => {
    const { topic, dependencies, search } = await setUpTopic();

    await findLessonSources(dependencies, topic, { ...CONTENT, subtopics: ['Images'] });

    expect(search).toHaveBeenCalledWith('Docker: Images');
  });
});

describe('listSourceLinks', () => {
  it('shows one link for the sections of one page', () => {
    const source = { title: 'Docker', url: LINK, content: '' };

    expect(listSourceLinks([source, source])).toEqual([{ title: 'Docker', url: LINK }]);
  });
});
