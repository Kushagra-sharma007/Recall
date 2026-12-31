import { parseChapters, parseVideoPage } from './video-page';

describe('parseVideoPage', () => {
  it('reads the title, the length and the chapters', () => {
    const details = JSON.stringify({
      videoId: 'aircAruvnKk',
      title: 'Neural "networks"',
      lengthSeconds: '1120',
      shortDescription: 'Hello\n0:00 Intro\n1:07 Neurons\n1:02:30 - Recap',
    });

    expect(parseVideoPage(`<script>var a = {"videoDetails":${details}}</script>`)).toEqual({
      title: 'Neural "networks"',
      lengthSeconds: 1120,
      chapters: [
        { title: 'Intro', startSeconds: 0 },
        { title: 'Neurons', startSeconds: 67 },
        { title: 'Recap', startSeconds: 3750 },
      ],
    });
  });

  it('finds nothing on a page without a video', () => {
    expect(parseVideoPage('<html></html>')).toEqual({ chapters: [] });
  });
});

describe('parseChapters', () => {
  it.each([
    ['the times do not start at 0:00', '1:00 One\n2:00 Two\n3:00 Three'],
    ['there are only two', '0:00 One\n2:00 Two'],
    ['the times are not in order', '0:00 One\n3:00 Two\n2:00 Three'],
  ])('finds no chapters when %s', (_case, description) => {
    expect(parseChapters(description)).toEqual([]);
  });
});
