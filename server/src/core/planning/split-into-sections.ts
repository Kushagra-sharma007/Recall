import { LINK_SECTION_CHARACTERS, LINK_SECTION_MAX_COUNT } from '../../common/constants/links';

interface TextBlock {
  /** Present when a new part of the content starts here. */
  readonly heading?: string;
  readonly text: string;
}

export interface ContentSection {
  readonly title?: string;
  readonly text: string;
}

/** Splits long content into parts to study, at its headings where that is possible. */
export function splitIntoSections(blocks: readonly TextBlock[]): ContentSection[] {
  const totalLength = blocks.reduce((total, block) => total + block.text.length, 0);
  // No section is shorter than this, so there are never more than the maximum.
  const minLength = Math.max(LINK_SECTION_CHARACTERS.MIN, totalLength / LINK_SECTION_MAX_COUNT);
  const maxLength = Math.max(LINK_SECTION_CHARACTERS.MAX, minLength);

  const sections: ContentSection[] = [];
  for (const { heading, text } of blocks) {
    const current = sections.at(-1);
    const isFull = current && current.text.length + text.length > maxLength;
    const canClose = !current || current.text.length >= minLength;
    if (current && !(canClose && (isFull || heading !== undefined))) {
      sections[sections.length - 1] = join(current, { title: heading, text });
    } else {
      sections.push({ title: heading, text });
    }
  }
  return mergeShortEnd(sections, minLength);
}

function mergeShortEnd(sections: ContentSection[], minLength: number): ContentSection[] {
  const others = sections.slice(0, -1);
  const last = sections.at(-1);
  const beforeLast = others.at(-1);
  if (!last || !beforeLast || last.text.length >= minLength) {
    return sections;
  }
  return [...others.slice(0, -1), join(beforeLast, last)];
}

/** The first heading names the section, and a later one stays in the text. */
function join(first: ContentSection, second: ContentSection): ContentSection {
  const addedText = second.title === undefined ? second.text : `${second.title}\n${second.text}`;
  return { title: first.title ?? second.title, text: `${first.text}\n${addedText}` };
}
