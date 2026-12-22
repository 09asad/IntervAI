const model = require('../config/gemini');

const generateAIResponse = async (prompt) => {
  const result = await model.generateContent(prompt);

  return result.response.text();
};

module.exports = { generateAIResponse };