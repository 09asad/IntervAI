const Interview = require('../models/Interview');
const { generateAIResponse } = require('../services/gemini.service');

const interviewSocket = (io) => {

  io.on('connection', (socket) => {
    console.log('👤 User connected:', socket.id);

    // Join interview room
    socket.on('join-interview', async (data) => {
      try {
        const { interviewId } = data;

        const interview = await Interview.findById(interviewId);

        if (!interview) {
          return socket.emit('error', {
            message: 'Interview not found'
          });
        }

        socket.join(interviewId);

        console.log(`User joined interview: ${interviewId}`);

        const greeting = `Hello! I'm your AI interviewer.
        You're interviewing for the ${interview.position}
        position. Let me introduce myself and we'll begin
        with some questions. Are you ready?`;

        socket.emit('ai-response', {
          message: greeting
        });

      } catch (error) {
        console.error('Join interview error:', error);

        socket.emit('error', {
          message: 'Unable to join interview'
        });
      }
    });

    // Handle user's voice/text message
    socket.on('user-message', async (data) => {
      try {
        const { interviewId, message } = data;

        // Save user's message
        const interview = await Interview.findByIdAndUpdate(
          interviewId,
          {
            $push: {
              chatTranscript: {
                role: 'user',
                message,
                timestamp: new Date()
              }
            }
          },
          { new: true }
        );

        if (!interview) {
          return socket.emit('error', {
            message: 'Interview not found'
          });
        }

        // Prepare AI prompt
        const prompt = `
          You are an AI interviewer conducting a
          ${interview.difficulty} level interview for a
          ${interview.position} position for someone with
          ${interview.experience} experience.

          User said: "${message}"

          Respond professionally as an interviewer.
          Ask relevant technical or behavioral questions
          based on the position.
          Keep responses concise and conversational.
        `;

        // Generate AI response
        const aiResponse = await generateAIResponse(prompt);

        // Save AI response
        await Interview.findByIdAndUpdate(interviewId, {
          $push: {
            chatTranscript: {
              role: 'ai',
              message: aiResponse,
              timestamp: new Date()
            }
          }
        });

        // Send response to frontend
        socket.emit('ai-response', {
          message: aiResponse
        });

      } catch (error) {
        console.error('Interview error:', error);

        socket.emit('error', {
          message: 'Something went wrong'
        });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('👤 User disconnected:', socket.id);
    });

  });
};

module.exports = interviewSocket;