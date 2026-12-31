import { fetchTranscript, YoutubeTranscriptNotAvailableLanguageError } from 'youtube-transcript';
import { z } from 'zod';

import { LINK_TIMEOUT_MS, TRANSCRIPT_PARAGRAPH_CHARACTERS } from '../../common/constants/links';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import { logOrRethrowProviderError } from '../log-or-rethrow-provider-error';
import type { ContentBlock, ExtractedContent, IContentExtractor } from './content-extractor';
import { fetchPage } from './fetch-page';
import { parseVideoPage, type VideoChapter, type VideoPage } from './video-page';

const PROVIDER = 'YouTube';
const VIDEO_ID_PATTERN = /^[\w-]{11}$/;
/** For example youtu.be/ID, youtube.com/shorts/ID and youtube.com/live/ID. */
const VIDEO_PATH = /^\/(?:(?:shorts|live|embed)\/)?([\w-]{11})\/?$/;
const MS_IN_SECOND = 1_000;

const transcriptSchema = z.array(z.object({ text: z.string(), offset: z.number() })).min(1);
type Transcript = z.infer<typeof transcriptSchema>;

export class YouTubeTranscriptExtractor implements IContentExtractor {
  async extract(url: URL): Promise<ExtractedContent> {
    const videoId = getVideoId(url);
    const [transcript, page] = await Promise.all([getTranscript(videoId), getVideoPage(videoId)]);
    return {
      title: page.title ?? 'YouTube video',
      blocks: joinIntoParagraphs(toSeconds(transcript, page.lengthSeconds), page.chapters),
    };
  }
}

function getVideoId(url: URL): string {
  const videoId = url.searchParams.get('v') ?? VIDEO_PATH.exec(url.pathname)?.[1] ?? '';
  if (!VIDEO_ID_PATTERN.test(videoId)) {
    throw new ExternalServiceError(PROVIDER, 'the link is not a video');
  }
  return videoId;
}

async function getTranscript(videoId: string): Promise<Transcript> {
  const timeLimitError = new ExternalServiceError(PROVIDER, 'the transcript took too long');
  const transcript = transcriptSchema.safeParse(
    await withTimeLimit(loadTranscript(videoId), LINK_TIMEOUT_MS, timeLimitError),
  );
  if (!transcript.success) {
    throw new ExternalServiceError(PROVIDER, 'the transcript is empty');
  }
  return transcript.data;
}

/** English when the video has it, otherwise the first language it has. */
async function loadTranscript(videoId: string): Promise<unknown> {
  try {
    return await fetchTranscript(videoId, { lang: 'en' }).catch((error: unknown) => {
      if (error instanceof YoutubeTranscriptNotAvailableLanguageError) {
        return fetchTranscript(videoId);
      }
      throw error;
    });
  } catch (error) {
    throw new ExternalServiceError(
      PROVIDER,
      error instanceof Error ? error.message : 'no transcript',
    );
  }
}

/** The title and the chapters are only nice to have, so a video without them can still be used. */
async function getVideoPage(videoId: string): Promise<VideoPage> {
  try {
    const page = await fetchPage(new URL(`https://www.youtube.com/watch?v=${videoId}`));
    return parseVideoPage(page.body.toString());
  } catch (error) {
    logOrRethrowProviderError(error);
    return { chapters: [] };
  }
}

/** YouTube gives the times in seconds or in milliseconds, depending on the video. */
function toSeconds(transcript: Transcript, lengthSeconds = Infinity): Transcript {
  const isInMilliseconds = (transcript.at(-1)?.offset ?? 0) > lengthSeconds;
  return isInMilliseconds
    ? transcript.map(({ text, offset }) => ({ text, offset: offset / MS_IN_SECOND }))
    : transcript;
}

/** A chapter always starts a new paragraph. */
function joinIntoParagraphs(
  transcript: Transcript,
  chapters: readonly VideoChapter[],
): ContentBlock[] {
  const blocks: { heading?: string; text: string }[] = [];
  let chapter: VideoChapter | undefined;
  for (const { text, offset } of transcript) {
    const currentChapter = chapters.filter(({ startSeconds }) => startSeconds <= offset).at(-1);
    const lastBlock = blocks.at(-1);
    const hasRoom = lastBlock && lastBlock.text.length < TRANSCRIPT_PARAGRAPH_CHARACTERS;
    if (hasRoom && currentChapter === chapter) {
      lastBlock.text += ` ${text}`;
    } else {
      blocks.push({
        heading: currentChapter === chapter ? undefined : currentChapter?.title,
        text,
      });
    }
    chapter = currentChapter;
  }
  return blocks;
}
