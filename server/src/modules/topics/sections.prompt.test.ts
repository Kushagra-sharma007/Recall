import { buildSectionsPrompt } from './sections.prompt';

const EXCERPT = { title: 'Images', content: 'An image is a template.' };

describe('buildSectionsPrompt', () => {
  it('puts the title and the sections inside their own tags', () => {
    const prompt = buildSectionsPrompt('Docker', [EXCERPT]);

    expect(prompt).toContain('<topic>\nDocker\n</topic>');
    expect(prompt).toContain('<sources>\n[1] Images\nAn image is a template.');
  });

  it('tells the AI to refuse a song', () => {
    expect(buildSectionsPrompt('Docker', [EXCERPT])).toContain(
      '- Not a learning topic, without any doubt: a song, a music video',
    );
  });
});
