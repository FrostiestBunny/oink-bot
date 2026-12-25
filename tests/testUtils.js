import { createDiscord, Permission } from 'discordjs-test-kit';
import { createBot, loadCommandsJSON } from '../bot.js';

export async function startBot(botPermissions = Permission.SendMessages) {
  const discord = await createDiscord();
  const server = discord.guild('My Server');
  const generalChannel = discord.textChannel(server, 'general');
  const client = createBot(discord.clientOptions);
  const commands = loadCommandsJSON();
  await discord.start(client, { commands, permissions: botPermissions });

  return { discord, server, generalChannel, client };
}
