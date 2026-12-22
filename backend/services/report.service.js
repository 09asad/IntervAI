const { generateAIResponse } = require('./gemini.service');

const generateReport = async (interview) => {
  const transcript = interview.chatTranscript
    .map(chat => `${chat.role.toUpperCase()}: ${chat.message}`)
    .join('\n\n');

  const prompt = `
    You are an expert interview analyst.
    Analyze the following job interview transcript and
    provide a detailed performance report.

    Interview Details:
    - Position: ${interview.position}
    - Experience Level: ${interview.experience}
    - Difficulty: ${interview.difficulty}

    Transcript:
    ${transcript}

    Respond ONLY with valid JSON in the following format:

    {
      "overallScore": <number between 0-100>,
      "strengths": [<array of 3-5 key strengths>],
      "weaknesses": [<array of 3-5 areas for improvement>],
      "technicalScore": <number between 0-100>,
      "communicationScore": <number between 0-100>,
      "confidenceScore": <number between 0-100>,
      "problemSolvingScore": <number between 0-100>,
      "detailedFeedback": "<comprehensive feedback>",
      "recommendations": [<array of 3-5 recommendations>],
      "questionsAsked": <number>,
      "answersGiven": <number>,
      "averageResponseLength": "<short/medium/long>",
      "interviewDuration": "<estimated duration>",
      "performanceLevel": "<Excellent/Good/Average/Needs Improvement>"
    }
  `;

  const aiResponse = await generateAIResponse(prompt);

  const cleanedResponse = aiResponse
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  const reportData = JSON.parse(cleanedResponse);

  return {
    ...reportData,
    interviewId: interview._id,
    position: interview.position,
    experience: interview.experience,
    difficulty: interview.difficulty,
    interviewDate: interview.createdAt
  };
};

module.exports = { generateReport };