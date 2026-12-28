import { MIN_VIDEO_CHAPTERS } from '../../common/constants/links';

export interface VideoChapter {
  readonly title: string;
  readonly startSeconds: number;
}

export interface VideoPage {
  readonly title?: string;
  readonly lengthSeconds?: number;
  readonly chapters: readonly VideoChapter[];
}

const DETAILS_START = '"videoDetails":{';
const JSON_STRING = String.raw`"((?:[^"\\]|\\.)*)"`;
/** A line of the description such as "1:02:30 - Fine-tuning". */
const CHAPTER_LINE = /^[^\w\n]*((?:\d{1,2}:)?\d{1,2}:\d{2})\b[^\p{L}\p{N}\n]*(\S.*)$/gmu;
const SECONDS_IN_MINUTE = 60;

/** Reads the title, the length and the chapters of a video from its page on YouTube. */
export function parseVideoPage(html: string): VideoPage {
  const start = html.indexOf(DETAILS_START);
  const details = start === -1 ? '' : html.slice(start);
  const lengthSeconds = Number(readField(details, 'lengthSeconds'));
  return {
    title: readField(details, 'title'),
    lengthSeconds: lengthSeconds > 0 ? lengthSeconds : undefined,
    chapters: parseChapters(readField(details, 'shortDescription') ?? ''),
  };
}

function readField(details: string, field: string): string | undefined {
  const value = new RegExp(`"${field}":${JSON_STRING}`).exec(details)?.[1];
  return value === undefined ? undefined : (JSON.parse(`"${value}"`) as string);
}

/** Chapters start at 0:00 and are in order; other times in a description are not chapters. */
export function parseChapters(description: string): VideoChapter[] {
  const chapters = [...description.matchAll(CHAPTER_LINE)].map(([, time = '', title = '']) => ({
    title: title.trim(),
    startSeconds: toSeconds(time),
  }));
  const isInOrder = chapters.every(
    ({ startSeconds }, index) => startSeconds > (chapters[index - 1]?.startSeconds ?? -1),
  );
  const isChapterList = chapters.length >= MIN_VIDEO_CHAPTERS && chapters[0]?.startSeconds === 0;
  return isChapterList && isInOrder ? chapters : [];
}

function toSeconds(time: string): number {
  return time.split(':').reduce((total, part) => total * SECONDS_IN_MINUTE + Number(part), 0);
}
