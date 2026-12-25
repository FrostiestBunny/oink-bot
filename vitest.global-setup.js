import { loadCommandsJSON } from './bot.js';

export function setup({ provide }) {
  const commandsJSON = loadCommandsJSON();
  provide('cachedCommandsJSON', commandsJSON);
}
