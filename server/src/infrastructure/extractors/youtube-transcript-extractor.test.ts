import {
  fetchTranscript,
  YoutubeTranscriptDisabledError,
  YoutubeTranscriptNotAvailableLanguageError,
} from 'youtube-transcript';

import { ExternalServiceError } from '../../common/errors/http-errors';
import { fetchPage } from './fetch-page';
import { YouTubeTranscriptExtractor } from './youtube-transcript-extractor';

jest.mock('./fetch-page');
jest.mock('youtube-transcript', () => ({
  ...jest.requireActual<object>('youtube-transcript'),
  fetchTranscript: jest.fn(),
}));

const VIDEO_ID = 'aircAruvnKk';
const SEGMENTS = [
  { text: 'hello', offset: 0, duration: 1 },
  { text: 'everyone', offset: 30_000, duration: 1 },
  { text: 'a neuron', offset: 61_000, duration: 1 },
];

function mockVideoPage(shortDescription: string): void {
  const details = { title: 'Neural networks', lengthSeconds: '90', shortDescription };
  jest.mocked(fetchPage).mockResolvedValue({
    url: '',
    contentType: 'text/html',
    body: Buffer.from(`{"videoDetails":${JSON.stringify(details)}}`),
  });
}

function extract(link = `https://www.youtube.com/watch?v=${VIDEO_ID}`) {
  return new YouTubeTranscriptExtractor().extract(new URL(link));
}

describe('YouTubeTranscriptExtractor', () => {
  beforeEach(() => {
    jest.mocked(fetchTranscript).mockResolvedValue(SEGMENTS);
    mockVideoPage('');
  });

  it('joins the transcript under the title of the video', async () => {
    await expect(extract()).resolves.toEqual({
      title: 'Neural networks',
      blocks: [{ text: 'hello everyone a neuron' }],
    });
  });

  it('starts a new part at every chapter', async () => {
    mockVideoPage('0:00 Intro\n1:00 Neurons\n1:20 End');

    await expect(extract()).resolves.toMatchObject({
      blocks: [
        { heading: 'Intro', text: 'hello everyone' },
        { heading: 'Neurons', text: 'a neuron' },
      ],
    });
  });

  it.each([`https://youtu.be/${VIDEO_ID}?t=5`, `https://www.youtube.com/shorts/${VIDEO_ID}`])(
    'understands %s',
    async (link) => {
      await extract(link);

      expect(fetchTranscript).toHaveBeenCalledWith(VIDEO_ID, { lang: 'en' });
    },
  );

  it('takes another language when there is no English transcript', async () => {
    jest
      .mocked(fetchTranscript)
      .mockRejectedValueOnce(
        new YoutubeTranscriptNotAvailableLanguageError('en', ['hi'], VIDEO_ID),
      );

    await expect(extract()).resolves.toMatchObject({ title: 'Neural networks' });
  });

  it('still reads the video when its page cannot be loaded', async () => {
    jest.spyOn(console, 'error').mockReturnValue(undefined);
    jest.mocked(fetchPage).mockRejectedValue(new ExternalServiceError('Link', 'status 429'));

    await expect(extract()).resolves.toMatchObject({ title: 'YouTube video' });
  });

  it('cannot read a video without a transcript', async () => {
    jest.mocked(fetchTranscript).mockRejectedValue(new YoutubeTranscriptDisabledError(VIDEO_ID));

    await expect(extract()).rejects.toBeInstanceOf(ExternalServiceError);
  });

  it('cannot read a link that is not a video', async () => {
    await expect(extract('https://www.youtube.com/@3blue1brown')).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
  });
});
