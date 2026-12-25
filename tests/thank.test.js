import { expect, it } from 'vitest';
import { startBot } from './testUtils';

it('replies with a thank message', async () => {
  const { discord, server, generalChannel } = await startBot();
  const alice = discord.member(server, 'alice');

  const reply = await alice.runCommand(generalChannel, 'thank');

  expect(reply.content).toBe(
    "Lorelei's presence in our lives has improved its quality, restored our hairlines, made our crops flourish, and ensured we win every gamble a thousandfold! Accept the Supreme Commyander into your heart now, and join her Space Colony!"
  );
});
