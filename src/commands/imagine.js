// src/commands/imagine.js
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('imagine')
    .setDescription('Generate an image (placeholder for now)')
    .addStringOption(opt =>
      opt.setName('prompt')
         .setDescription('Describe your image idea')
         .setRequired(true)
    ),

  async execute(interaction) {
    const prompt = interaction.options.getString('prompt');
    await interaction.reply(`🖼️ Image generation feature coming soon! (Prompt: ${prompt})`);
  }
};