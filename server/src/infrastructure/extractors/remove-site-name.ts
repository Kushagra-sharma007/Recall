interface Website {
  readonly siteName: string;
  readonly url: URL;
}

/** For example the " | MDN" in "Functions - JavaScript | MDN". */
const LAST_PART = /^(.+)\s[|\-–—·]\s(.+)$/;

/** Many pages end their title with the name of the website, which says nothing about the topic. */
export function removeSiteName(title: string, { siteName, url }: Website): string {
  const [, start, lastPart] = LAST_PART.exec(title) ?? [];
  if (start === undefined || lastPart === undefined) {
    return title;
  }
  const siteNames = [siteName, ...siteName.split(' '), ...url.hostname.split('.')].map(toLetters);
  const name = toLetters(lastPart);
  return name !== '' && siteNames.includes(name) ? start.trim() : title;
}

function toLetters(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}
