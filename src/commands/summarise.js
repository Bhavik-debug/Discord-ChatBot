// src/commands/summarize.js
const { SlashCommandBuilder } = require('discord.js');
const askGemini = require('../utils/gemini');
const { getUserMemory } = require('../utils/memory');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('summarize')
    .setDescription('Summarize your recent conversation.'),
  
  async execute(interaction) {
    await interaction.deferReply();
    const memory = await getUserMemory(interaction.user.id);

    if (memory.length === 0) {
      await interaction.editReply('No chat history found!');
      return;
    }

    const combined = memory.map(m => `${m.role}: ${m.text}`).join('\n');
    const summaryPrompt = `Summarize the following conversation in 3-4 sentences:\n\n${combined}`;
    const summary = await askGemini(summaryPrompt);
    await interaction.editReply(summary);
  }
};