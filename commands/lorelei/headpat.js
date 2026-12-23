//headpat message command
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
  .setName('headpat')
  .setDescription('Headpat a deserving person')
  .addUserOption((option) =>
    option
      .setName('target')
      .setDescription('The user to headpat')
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
      if (currentFrame % 3 === 0) {
        context.drawImage(avatar, 0, 20, avatar.width, avatar.height + 20);
      } else {
        context.drawImage(avatar, 0, 0, avatar.width, avatar.height);
      }
    };

    const buffer = await renderGif(
      path.join(__dirname, 'headpat.gif'),
      callBack,
      options
    );
    const attachment = new AttachmentBuilder(buffer, { name: 'headpat.gif' });

    return interaction.followUp({
      content: `${interaction.member} is headpatting ${target}!`,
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
