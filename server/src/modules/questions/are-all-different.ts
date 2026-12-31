/** Upper and lower case do not make two texts different. */
export function areAllDifferent(texts: readonly string[]): boolean {
  return new Set(texts.map((text) => text.toLowerCase())).size === texts.length;
}
