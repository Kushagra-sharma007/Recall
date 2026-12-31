const characters = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** The first character as people see it. An emoji is longer than one character of a string. */
export function getFirstCharacter(text: string): string {
  const [first] = characters.segment(text);
  return first?.segment ?? '';
}
