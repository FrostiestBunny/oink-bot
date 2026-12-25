require('dotenv').config();
const argv = require('yargs/yargs')(process.argv.slice(2)).parse();

const { REST, Routes } = require('discord.js');
const { loadCommandsJSON } = require('./bot');

const token = process.env.TOKEN;
const clientId = process.env.CLIENT_ID;
let guildId;
let deploymentMessage;
if (argv.deploy) {
  guildId = process.env.MAIN_GUILD_ID;
  deploymentMessage = 'Deploying to the Space Cat Server';
} else {
  guildId = process.env.DEV_GUILD_ID;
  deploymentMessage = 'Deploying to the Development Server';
}

const commands = loadCommandsJSON();

// Construct and prepare an instance of the REST module
const rest = new REST().setToken(token);

// and deploy your commands!
(async () => {
  try {
    console.log(deploymentMessage);
    console.log(
      `Started refreshing ${commands.length} application (/) commands.`
    );

    // The put method is used to fully refresh all commands in the guild with the current set
    const data = await rest.put(
      Routes.applicationGuildCommands(clientId, guildId),
      { body: commands }
    );
    // const data = await rest.put(Routes.applicationCommands(clientId), {
    //   body: commands,
    // });

    console.log(
      `Successfully reloaded ${data.length} application (/) commands.`
    );
  } catch (error) {
    // And of course, make sure you catch and log any errors!
    console.error(error);
  }
})();
