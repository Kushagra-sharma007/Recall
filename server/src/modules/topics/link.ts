import { INPUT_TYPE, type LinkInputType } from '../../common/constants/topics';

const LINK_START = /^(https?:\/\/|www\.|(m\.)?youtube\.com\/|youtu\.be\/)/i;
const PROTOCOL = /^https?:\/\//i;
const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'];
const SHORT_YOUTUBE_HOST = 'youtu.be';

export function looksLikeLink(input: string): boolean {
  return LINK_START.test(input);
}

/** Gives nothing for text that is not a valid address of a website. */
export function parseLink(input: string): URL | undefined {
  if (!looksLikeLink(input) || /\s/.test(input)) {
    return undefined;
  }
  return URL.parse(PROTOCOL.test(input) ? input : `https://${input}`) ?? undefined;
}

export function getLinkType({ hostname }: URL): LinkInputType {
  const isYouTube = hostname === SHORT_YOUTUBE_HOST || YOUTUBE_HOSTS.includes(hostname);
  return isYouTube ? INPUT_TYPE.YOUTUBE_LINK : INPUT_TYPE.ARTICLE_LINK;
}
