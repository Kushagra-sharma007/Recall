import { LINK_SECTION_CHARACTERS, LINK_SECTION_MAX_COUNT } from '../../common/constants/links';
import { splitIntoSections } from './split-into-sections';

const LONG_TEXT = 'a'.repeat(LINK_SECTION_CHARACTERS.MIN);

describe('splitIntoSections', () => {
  it('starts a new section at every heading', () => {
    const sections = splitIntoSections([
      { text: LONG_TEXT },
      { heading: 'Images', text: LONG_TEXT },
      { heading: 'Containers', text: LONG_TEXT },
    ]);

    expect(sections.map(({ title }) => title)).toEqual([undefined, 'Images', 'Containers']);
  });

  it('joins short parts and keeps their headings in the text', () => {
    const sections = splitIntoSections([
      { heading: 'Images', text: 'An image is a template.' },
      { heading: 'Containers', text: 'A container runs.' },
    ]);

    expect(sections).toEqual([
      { title: 'Images', text: 'An image is a template.\nContainers\nA container runs.' },
    ]);
  });

  it('splits long text without headings', () => {
    const blocks = Array.from({ length: 12 }, () => ({ text: LONG_TEXT }));

    expect(splitIntoSections(blocks).length).toBeGreaterThan(1);
  });

  it('never makes more sections than the maximum', () => {
    const blocks = Array.from({ length: 200 }, (_, index) => ({
      heading: `Chapter ${String(index)}`,
      text: LONG_TEXT,
    }));

    expect(splitIntoSections(blocks).length).toBeLessThanOrEqual(LINK_SECTION_MAX_COUNT);
  });

  it('joins a short end with the section before it', () => {
    const sections = splitIntoSections([
      { heading: 'Images', text: LONG_TEXT },
      { heading: 'Next steps', text: 'Read more.' },
    ]);

    expect(sections).toEqual([{ title: 'Images', text: `${LONG_TEXT}\nNext steps\nRead more.` }]);
  });

  it('gives nothing for empty content', () => {
    expect(splitIntoSections([])).toEqual([]);
  });
});
