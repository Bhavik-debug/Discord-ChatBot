// src/utils/gemini.js
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini client (v1)
const genAI = new GoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function askGemini(prompt, memory = []) {
  try {
    // Combine past conversation context
    const context = [
      ...memory.map(m => `${m.role.toUpperCase()}: ${m.text}`),
      `USER: ${prompt}`,
    ].join("\n");

    // ✅ Correct way: Create model instance
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    // You can also use "gemini-1.5-pro" if you prefer

    // Generate content
    const result = await model.generateContent(context);

    // Get response text safely
    const text = result.response.text();
    console.log("🧠 Gemini Reply:", text);
    return text;
  } catch (err) {
    console.error("⚠️ Gemini API Error:", err);
    return "Sorry, something went wrong talking to Gemini.";
  }
}

module.exports = askGemini;