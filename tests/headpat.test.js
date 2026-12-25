import { expect, it } from 'vitest';
import { startBot } from './testUtils';

it('sends a gif', async () => {
  const { discord, server, generalChannel } = await startBot();
  const headpater = discord.member(server, 'Headpater');
  const headpat = discord.member(server, 'Headpat');

  const reply = await headpater.runCommand(generalChannel, 'headpat', {
    target: headpat,
  });

  expect(reply.content).toBe(
    `<@${headpater.id}> is headpatting <@${headpat.id}>!`
  );
});
