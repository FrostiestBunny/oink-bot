import { expect, it } from 'vitest';
import { startBot } from './testUtils';

it('sends a gif', async () => {
  const { discord, server, generalChannel } = await startBot();
  const bonker = discord.member(server, 'Bonker');
  const bonked = discord.member(server, 'Bonked');

  const reply = await bonker.runCommand(generalChannel, 'bonk', {
    target: bonked,
  });

  expect(reply.content).toBe(`<@${bonker.id}> is bonking <@${bonked.id}>!`);
});
