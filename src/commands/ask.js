// src/commands/ask.js
const { SlashCommandBuilder } = require('discord.js');
const askGemini = require('../utils/gemini');
const { storeMessage, getUserMemory } = require('../utils/memory');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ask')
    .setDescription('Ask the AI anything!')
    .addStringOption(opt =>
      opt.setName('question')
         .setDescription('Your question')
         .setRequired(true)
    ),
  
  async execute(interaction) {
    const question = interaction.options.getString('question');
    await interaction.deferReply();

    const memory = await getUserMemory(interaction.user.id);
    const reply = await askGemini(question, memory);

    await storeMessage(interaction.user.id, 'user', question);
    await storeMessage(interaction.user.id, 'bot', reply);

    await interaction.editReply(reply);
  }
};