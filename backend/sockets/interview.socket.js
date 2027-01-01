
const mongoose = require('mongoose');

const Interview = require('../models/Interview');

const {
  generateAIResponse
} = require('../services/gemini.service');

const {
  buildInterviewPrompt
} = require('../services/rag.service');

const interviewSocket = (io) => {

  io.on('connection', (socket) => {

    console.log('User connected:', socket.user._id);

    let isGenerating = false;

    // Reject events when JWT has expired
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

        const { interviewId } = data || {};

        if (!mongoose.isValidObjectId(interviewId)) {
          return socket.emit('error', {
            message: 'Invalid interview ID'
          });
        }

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

        await socket.join(interviewId);

        console.log(
          `User joined interview: ${interviewId}`
        );

        console.log(
          `Interview mode: ${interview.interviewMode}`
        );

        // Resume an existing conversation
        if (interview.chatTranscript.length > 0) {

          const lastMessage =
            interview.chatTranscript[
              interview.chatTranscript.length - 1
            ];

          socket.emit('ai-response', {
            message: lastMessage.role === 'ai'
              ? lastMessage.message
              : 'Welcome back! Let us continue the interview.'
          });

          return;
        }

        const greeting =
          interview.interviewMode === 'resume'
            ? `Hello! I'm your AI interviewer.
               You're interviewing for the
               ${interview.position} position.
               I'll ask questions based on your
               resume and technical experience.
               Are you ready?`
            : `Hello! I'm your AI interviewer.
               You're interviewing for the
               ${interview.position} position.
               Are you ready to begin?`;

        // Save greeting in conversation history
        const greetedInterview = await Interview.findOneAndUpdate(
          {
            _id: interviewId,
            userId: socket.user._id,
            isStart: true,
            chatTranscript: { $size: 0 }
          },
          {
            $push: {
              chatTranscript: {
                role: 'ai',
                message: greeting,
                timestamp: new Date()
              }
            }
          },
          { new: true }
        );

        if (!greetedInterview) {
          return socket.emit('error', {
            message: 'Interview state changed. Please rejoin.'
          });
        }

        socket.emit('ai-response', {
          message: greeting
        });

      } catch (error) {

        console.error('Join interview error:', error.message);

        socket.emit('error', {
          message: 'Unable to join interview'
        });
      }
    });

    // Handle candidate response
    socket.on('user-message', async (data) => {

      const { interviewId, message } = data || {};

      if (!mongoose.isValidObjectId(interviewId)) {
        return socket.emit('error', {
          message: 'Invalid interview ID'
        });
      }

      if (
        typeof message !== 'string' ||
        !message.trim()
      ) {
        return socket.emit('error', {
          message: 'Message is required'
        });
      }

      if (message.length > 5000) {
        return socket.emit('error', {
          message: 'Message is too long'
        });
      }

      if (!socket.rooms.has(interviewId)) {
        return socket.emit('error', {
          message: 'Join the interview first'
        });
      }

      if (isGenerating) {
        return socket.emit('error', {
          message: 'Please wait for the current AI response'
        });
      }

      isGenerating = true;

      try {

        // Save candidate response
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
                message: message.trim(),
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

        // Build general or RAG-augmented prompt
        const prompt = await buildInterviewPrompt(
          interview,
          message.trim()
        );

        // Generate AI response
        const aiResponse = await generateAIResponse(prompt);

        // Recheck authentication after external API calls
        if (Date.now() >= socket.tokenExpiresAt) {
          socket.disconnect(true);
          return;
        }

        // Save AI response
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

        console.error('Interview error:', error.message);

        socket.emit('error', {
          message: 'Unable to generate interview response. Please try again.'
        });

      } finally {

        isGenerating = false;
      }
    });

    socket.on('disconnect', () => {

      console.log(
        'User disconnected:',
        socket.user._id
      );
    });

  });
};

module.exports = interviewSocket;
