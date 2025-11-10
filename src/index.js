require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const connectDB = require('./database/connect');
const fs = require('fs');
const path = require('path');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Load commands dynamically
client.commands = new Collection();
const commandFiles = fs.readdirSync('./src/commands').filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(`./commands/${file}`);
  client.commands.set(command.data.name, command);
}

// Handle interactions
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(err);
    await interaction.reply({ content: 'Error executing command', ephemeral: true });
  }
});

client.on('messageCreate', async message => {
  // Ignore bot messages
  if (message.author.bot) return;

  // Log what bot is seeing (for debugging)
  console.log(`📩 Message received from ${message.author.username}: ${message.content}`);

  // Skip slash commands
  if (message.content.startsWith('/')) return;

  // Skip empty messages
  if (!message.content.trim()) return;

  // Show "SmartBot is typing..."
  message.channel.sendTyping();

  try {
    // Import helpers dynamically to avoid cache issues
    const { storeMessage, getUserMemory } = require('./utils/memory');
    const askGemini = require('./utils/gemini');

    // Retrieve past conversation context
    const memory = await getUserMemory(message.author.id);

    // Call Gemini API
    const reply = await askGemini(message.content, memory);

    // Store messages in MongoDB
    await storeMessage(message.author.id, 'user', message.content);
    await storeMessage(message.author.id, 'bot', reply);

    // Send reply to user
    await message.reply(reply || "🤔 I’m not sure what to say!");
    console.log("✅ Replied successfully!");
  } catch (err) {
    console.error("❌ Error in message handler:", err);
    await message.reply("⚠️ Sorry, I ran into an error while thinking!");
  }
});


client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  connectDB();
});

client.login(process.env.DISCORD_TOKEN);