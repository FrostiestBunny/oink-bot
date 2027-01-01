import { expect, it } from 'vitest';
import { startBot } from './testUtils';

it('replies with 3 tarot images', async () => {
  const { discord, server, generalChannel } = await startBot();
  const alice = discord.member(server, 'alice');

  const reply = await alice.runCommand(generalChannel, 'tarot', {
    question: 'Test question?',
  });

  for (const component of reply.components) {
    // top container
    const firstTextField = component.components[0];
    expect(firstTextField.content).toBe('# *Test question?*');
    expect(firstTextField.type).toBe(10);

    const mediaGallery = component.components[1];
    expect(mediaGallery.type).toBe(12);
    expect(mediaGallery.items.length).toBe(3);

    const secondTextField = component.components[2];
    const names = [
      mediaGallery.items[0].description,
      mediaGallery.items[1].description,
      mediaGallery.items[2].description,
    ];
    const matcher = new RegExp(
      `\\b${names[0]}\\b.*\\b${names[1]}\\b.*\\b${names[2]}\\b`,
      'i'
    );
    expect(secondTextField.content).toMatch(matcher);
  }
});
