const REMOVED_TAG = '[removed]';

/**
 * Puts text we did not write (from the learner or the web) between tags in a prompt.
 * The same tag inside the text is removed, so the text cannot close it early.
 */
export function wrapAsData(tag: string, text: string): string {
  const sameTag = new RegExp(`<\\s*/?\\s*${tag}\\s*>`, 'gi');
  return `<${tag}>\n${text.replace(sameTag, REMOVED_TAG)}\n</${tag}>`;
}
