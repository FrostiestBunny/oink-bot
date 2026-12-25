require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const Sequelize = require('sequelize');
const {
  ActivityType,
  Client,
  Collection,
  GatewayIntentBits,
} = require('discord.js');

const DEBUG = process.env.DEBUG === 'true' ? true : false;
const DB_PASS = process.env.DB_PASS;

let loadedCommands = null;
const loadCommands = () => {
  if (loadedCommands !== null) {
    return loadedCommands;
  }

  const commands = new Collection();
  const foldersPath = path.join(__dirname, 'commands');
  const commandFolders = fs.readdirSync(foldersPath);

  for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs
      .readdirSync(commandsPath)
      .filter((file) => file.endsWith('.js'));
    for (const file of commandFiles) {
      const filePath = path.join(commandsPath, file);
      const command = require(filePath);
      if ('data' in command && 'execute' in command) {
        commands.set(command.data.name, command);
      } else {
        console.log(
          `[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`
        );
      }
    }
  }

  loadedCommands = commands;
  return loadedCommands;
};

let loadedCommandsJSON = null;
const loadCommandsJSON = () => {
  if (loadedCommandsJSON !== null) {
    return loadedCommandsJSON;
  }

  if (globalThis.__CACHED_COMMANDS_JSON__ !== undefined) {
    loadedCommandsJSON = globalThis.__CACHED_COMMANDS_JSON__;
    return loadedCommandsJSON;
  }

  const commands = [];
  const foldersPath = path.join(__dirname, 'commands');
  const commandFolders = fs.readdirSync(foldersPath);

  for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs
      .readdirSync(commandsPath)
      .filter((file) => file.endsWith('.js'));
    for (const file of commandFiles) {
      const filePath = path.join(commandsPath, file);
      const command = require(filePath);
      if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
      } else {
        console.log(
          `[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`
        );
      }
    }
  }

  loadedCommandsJSON = commands;
  return loadedCommandsJSON;
};

const loadEvents = (client) => {
  const eventsPath = path.join(__dirname, 'events');
  const eventFiles = fs
    .readdirSync(eventsPath)
    .filter((file) => file.endsWith('.js'));

  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
      if (DEBUG)
        console.log(`Adding one-time event ${event.name} from ${file}`);
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      if (DEBUG) console.log(`Adding event ${event.name} from ${file}`);
      client.on(event.name, (...args) => event.execute(...args));
    }
  }
};

const setupDatabase = () => {
  const sequelize = new Sequelize('database', 'admin', DB_PASS, {
    host: 'localhost',
    dialect: 'sqlite',
    logging: DEBUG,
    storage: 'database.sqlite',
  });

  // CREATE TABLE |discord_id|discord_name|twitch_name
  const Twitch = sequelize.define('twitch_name', {
    discord_id: {
      type: Sequelize.STRING,
      unique: true,
    },
    discord_name: Sequelize.STRING,
    twitch_name: Sequelize.STRING,
  });

  const LPromises = sequelize.define('promise', {
    promise: {
      type: Sequelize.TEXT,
      unique: true,
    },
    fulfilled: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
  });

  const bannedTable = sequelize.define('regex', {
    regex: {
      type: Sequelize.TEXT,
      unique: true,
    },
    word: Sequelize.STRING,
  });

  return { Twitch, LPromises, bannedTable };
};

const createBot = (clientOptions = {}) => {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
    presence: {
      activities: [{ name: 'you sleep', type: ActivityType.Watching }],
    },
    ...clientOptions,
  });

  client.commands = loadCommands();
  client.cooldowns = new Collection();
  loadEvents(client);
  const db = setupDatabase();
  client.twitchDB = db.Twitch;
  client.promiseDB = db.LPromises;
  client.bannedTable = db.bannedTable;

  return client;
};

module.exports = { createBot, loadCommandsJSON };
