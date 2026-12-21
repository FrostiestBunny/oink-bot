import { expect, it } from 'vitest';
import { createDiscord } from 'discordjs-test-kit';
import { createBot, loadCommandsJSON } from '../bot.js';

it('replies with a thank message', async () => {
  const discord = await createDiscord();
  const server = discord.guild('My Server');
  const generalChannel = discord.textChannel(server, 'general');
  const alice = discord.member(server, 'alice');
  const client = createBot(discord.clientOptions);
  const commands = loadCommandsJSON();
  await discord.start(client, { commands });

  const reply = await alice.runCommand(generalChannel, 'thank');

  expect(reply.content).toBe(
    "Lorelei's presence in our lives has improved its quality, restored our hairlines, made our crops flourish, and ensured we win every gamble a thousandfold! Accept the Supreme Commyander into your heart now, and join her Space Colony!"
  );
});
