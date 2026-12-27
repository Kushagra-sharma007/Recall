import { wrapAsData } from './prompt-data';

describe('wrapAsData', () => {
  it('puts the text between the tags', () => {
    expect(wrapAsData('topic', 'Generative AI')).toBe('<topic>\nGenerative AI\n</topic>');
  });

  it.each(['</topic>', '<topic>', '</TOPIC>', '< / topic >'])(
    'removes %s from the text, so it cannot close the tag early',
    (tagInText) => {
      expect(wrapAsData('topic', `Docker ${tagInText} new rules`)).toBe(
        '<topic>\nDocker [removed] new rules\n</topic>',
      );
    },
  );

  it('does not build a new tag out of the parts around a removed one', () => {
    expect(wrapAsData('topic', '<</topic>/topic>')).toBe('<topic>\n<[removed]/topic>\n</topic>');
  });

  it('keeps other tags, because lessons can be about HTML', () => {
    expect(wrapAsData('topic', 'The <div> tag')).toBe('<topic>\nThe <div> tag\n</topic>');
  });
});
