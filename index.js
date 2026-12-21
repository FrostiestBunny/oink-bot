require('dotenv').config();
const { createBot } = require('./bot');

const TOKEN = process.env.TOKEN;

const client = createBot();

if (process.argv.includes('--dry-run')) {
  console.log('Dry run successful: all modules loaded without errors.');
  process.exit(0);
}

client.login(TOKEN);
