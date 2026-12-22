//headpat message command
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const GIFEncoder = require('gif-encoder-2');
const { GifReader } = require('omggif');
const fs = require('node:fs');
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

const renderHeadpatGif = async (inputPath, drawCallback, options = {}) => {
  const gifBuffer = fs.readFileSync(inputPath);
  const reader = new GifReader(gifBuffer);
  const { width, height } = reader;
  const totalFrames = reader.numFrames();

  const rawCanvas = createCanvas(width, height);
  const rawCtx = rawCanvas.getContext('2d');
  const rawImageData = rawCtx.createImageData(width, height);

  const accumCanvas = createCanvas(width, height);
  const accumCtx = accumCanvas.getContext('2d');

  const outCanvas = createCanvas(width, height);
  const outCtx = outCanvas.getContext('2d');

  const firstFrameInfo = reader.frameInfo(0);
  const encoder = new GIFEncoder(
    width,
    height,
    options.algorithm || 'neuquant',
    options.optimiser ?? true
  );
  encoder.start();
  encoder.setRepeat(options.repeat ?? 0);
  if (options.fps) {
    encoder.setFrameRate(options.fps);
  } else {
    encoder.setDelay(options.delay ?? firstFrameInfo.delay * 10);
  }
  encoder.setTransparent(0x000000);
  if (options.quality) {
    encoder.setQuality(options.quality === 100 ? 1 : options.quality);
  }

  for (let i = 0; i < totalFrames; i++) {
    const info = reader.frameInfo(i);

    let savedImageData = null;
    if (info.disposal === 3) {
      savedImageData = accumCtx.getImageData(0, 0, width, height);
    }

    rawImageData.data.fill(0);
    reader.decodeAndBlitFrameRGBA(i, rawImageData.data);
    rawCtx.putImageData(rawImageData, 0, 0);
    accumCtx.drawImage(rawCanvas, 0, 0);

    outCtx.globalCompositeOperation = 'source-over';
    outCtx.clearRect(0, 0, width, height);
    outCtx.drawImage(accumCanvas, 0, 0);

    await drawCallback(outCtx, width, height, totalFrames, i + 1);
    encoder.addFrame(outCtx);

    if (info.disposal === 2) {
      accumCtx.clearRect(info.x, info.y, info.width, info.height);
    } else if (info.disposal === 3 && savedImageData) {
      accumCtx.putImageData(savedImageData, 0, 0);
    }
  }

  encoder.finish();
  return encoder.out.getData();
};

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

    const buffer = await renderHeadpatGif(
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
