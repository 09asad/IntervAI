const Interview = require('../models/Interview');
const { generateAIResponse } = require('../services/gemini.service');

const interviewSocket = (io) => {

  io.on('connection', (socket) => {
    console.log('User connected:', socket.user._id);

    // Reject events when the JWT has expired
    socket.use((packet, next) => {
      if (Date.now() >= socket.tokenExpiresAt) {
        socket.disconnect(true);
        return next(new Error('Token expired'));
      }

      next();
    });

    // Join interview
    socket.on('join-interview', async (data) => {
      try {
        const { interviewId } = data;

        const interview = await Interview.findOne({
          _id: interviewId,
          userId: socket.user._id,
          isStart: true
        });

        if (!interview) {
          return socket.emit('error', {
            message: 'Active interview not found'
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

    // Handle user message
    socket.on('user-message', async (data) => {
      try {
        const { interviewId, message } = data;

        if (typeof message !== 'string' || !message.trim()) {
          return socket.emit('error', {
            message: 'Message is required'
          });
        }

        if (!socket.rooms.has(interviewId)) {
          return socket.emit('error', {
            message: 'Join the interview first'
          });
        }

        const interview = await Interview.findOneAndUpdate(
          {
            _id: interviewId,
            userId: socket.user._id,
            isStart: true
          },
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
            message: 'Active interview not found'
          });
        }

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

        const aiResponse = await generateAIResponse(prompt);

        const updatedInterview = await Interview.findOneAndUpdate(
          {
            _id: interviewId,
            userId: socket.user._id,
            isStart: true
          },
          {
            $push: {
              chatTranscript: {
                role: 'ai',
                message: aiResponse,
                timestamp: new Date()
              }
            }
          },
          { new: true }
        );

        if (!updatedInterview) {
          return socket.emit('error', {
            message: 'Interview has ended'
          });
        }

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

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.user._id);
    });

  });
};

module.exports = interviewSocket;