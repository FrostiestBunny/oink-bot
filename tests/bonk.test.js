import { expect, it } from 'vitest';
import { createDiscord } from 'discordjs-test-kit';
import { createBot, loadCommandsJSON } from '../bot.js';

it('sends a gif', async () => {
  const discord = await createDiscord();
  const server = discord.guild('My Server');
  const generalChannel = discord.textChannel(server, 'general');
  const bonker = discord.member(server, 'Bonker');
  const bonked = discord.member(server, 'Bonked');
  const client = createBot(discord.clientOptions);
  const commands = loadCommandsJSON();
  await discord.start(client, { commands });

  const reply = await bonker.runCommand(generalChannel, 'bonk', {
    target: bonked,
  });

  expect(reply.content).toBe(`<@${bonker.id}> is bonking <@${bonked.id}>!`);
});
