const { loadTarotDeck } = require('../../commandUtils');
const { chooseRandomItemsFromArray } = require('../../randomUtil');
const {
  SlashCommandBuilder,
  MessageFlags,
  ContainerBuilder,
} = require('discord.js');

const data = new SlashCommandBuilder()
  .setName('tarot')
  .setDescription('Ask for a tarot reading.')
  .addStringOption((option) =>
    option
      .setName('question')
      .setDescription('The question you want to ask.')
      .setRequired(true)
  );

const execute = async (interaction) => {
  try {
    const question = interaction.options.getString('question');

    if (interaction.client.tarotDeck === undefined) {
      interaction.client.tarotDeck = await loadTarotDeck();
    }
    const tarotDeck = interaction.client.tarotDeck;
    const chosenCards = chooseRandomItemsFromArray(tarotDeck, 3);

    const container = new ContainerBuilder()
      .setAccentColor(0x0099ff)
      .addTextDisplayComponents((textDisplay) =>
        textDisplay.setContent(`# *${question}*`)
      )
      .addMediaGalleryComponents((mediaGallery) =>
        mediaGallery.addItems(
          (mediaGalleryItem) =>
            mediaGalleryItem
              .setDescription(chosenCards[0].name)
              .setURL(chosenCards[0].imageUrl)
              .setSpoiler(true),
          (mediaGalleryItem) =>
            mediaGalleryItem
              .setDescription(chosenCards[1].name)
              .setURL(chosenCards[1].imageUrl)
              .setSpoiler(true),
          (mediaGalleryItem) =>
            mediaGalleryItem
              .setDescription(chosenCards[2].name)
              .setURL(chosenCards[2].imageUrl)
              .setSpoiler(true)
        )
      )
      .addTextDisplayComponents((textDisplay) =>
        textDisplay.setContent(
          `You drew ||**${chosenCards[0].name}**||, ||**${chosenCards[1].name}**||, and ||**${chosenCards[2].name}**||`
        )
      );

    await interaction.reply({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
    });
  } catch (error) {
    console.error(error);
    await interaction.reply({
      content: 'Something went wrong...',
      flags: MessageFlags.Ephemeral,
    });
  }
};

module.exports = { data, execute };
