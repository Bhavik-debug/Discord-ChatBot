const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema({
  userId: String,
  messages: [
    {
      role: String, // "user" or "bot"
      text: String,
      timestamp: { type: Date, default: Date.now }
    }
  ]
});

const Memory = mongoose.model('Memory', memorySchema);

async function storeMessage(userId, role, text) {
  let userMemory = await Memory.findOne({ userId });
  if (!userMemory) {
    userMemory = new Memory({ userId, messages: [] });
  }
  userMemory.messages.push({ role, text });
  if (userMemory.messages.length > 10) userMemory.messages.shift(); // keep last 10 messages
  await userMemory.save();
}

async function getUserMemory(userId) {
  const data = await Memory.findOne({ userId });
  return data ? data.messages : [];
}

module.exports = { storeMessage, getUserMemory };