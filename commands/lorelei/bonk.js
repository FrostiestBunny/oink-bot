//bonk message command
const { loadImage } = require('@napi-rs/canvas');
const { renderGif } = require('../../commandUtils');
const path = require('node:path');
const {
  SlashCommandBuilder,
  AttachmentBuilder,
  MessageFlags,
} = require('discord.js');

//name of slash command & description
const data = new SlashCommandBuilder()
  .setName('bonk')
  .setDescription('Kill them with hammers')
  .addUserOption((option) =>
    option
      .setName('target')
      .setDescription('The one we are offering a headache to')
      .setRequired(true)
  );

//adds user's profile pic to canvas
const execute = async (interaction) => {
  await interaction.deferReply();
  const target = interaction.options.getMember('target');
  const options = {
    fps: 15,
    delay: 0,
    repeat: 0,
    algorithm: 'neuquant',
    optimiser: true,
    quality: 100,
  };

  try {
    const avatar = await loadImage(
      target.displayAvatarURL({ extension: 'png' })
    );

    const callBack = async (
      context,
      width,
      height,
      totalFrames,
      currentFrame
    ) => {
      context.globalCompositeOperation = 'destination-over';
      if (currentFrame % 7 === 0) {
        context.drawImage(avatar, 0, 20, avatar.width, avatar.height + 20);
      } else {
        context.drawImage(avatar, 0, 0, avatar.width, avatar.height);
      }
    };

    const buffer = await renderGif(
      path.join(__dirname, 'bonk.gif'),
      callBack,
      options
    );
    const attachment = new AttachmentBuilder(buffer, { name: 'bonk.gif' });

    return interaction.followUp({
      content: `${interaction.member} is bonking ${target}!`,
      files: [attachment],
    });
  } catch (error) {
    console.error(error);
    return interaction.followUp({
      content: 'Something went wrong, whoops. <:nyaSad:1250106743514599435>',
      flags: MessageFlags.Ephemeral,
    });
  }
};
module.exports = { data, execute };
