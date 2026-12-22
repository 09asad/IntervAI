const Interview = require('../models/Interview');
const { generateReport } = require('../services/report.service');

// Start Interview
const startInterview = async (req, res) => {
  try {
    const { userId, position, experience, difficulty } = req.body;

    const interview = new Interview({
      userId,
      position,
      experience,
      difficulty,
      isStart: true,
      chatTranscript: []
    });

    await interview.save();

    res.status(201).json({
      message: 'Interview started',
      interviewId: interview._id
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// Stop Interview
const stopInterview = async (req, res) => {
  try {
    const interview = await Interview.findByIdAndUpdate(
      req.params.interviewId,
      { isStart: false },
      { new: true }
    );

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found'
      });
    }

    res.json({
      message: 'Interview stopped',
      interview
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// Get User Interviews
const getUserInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({
      userId: req.params.userId
    }).sort({ createdAt: -1 });

    res.json({
      message: 'Interviews retrieved successfully',
      count: interviews.length,
      interviews
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

const generateInterviewReport = async (req, res) => {
  try {
    const interview = await Interview.findById(
      req.params.interviewId
    );

    if (!interview) {
      return res.status(404).json({
        message: 'Interview not found'
      });
    }

    const report = await generateReport(interview);

    res.json({
      message: 'Report generated successfully',
      report
    });

  } catch (error) {
    console.error('Report generation error:', error);

    res.status(500).json({
      message: 'Error generating report'
    });
  }
};

module.exports = {
  startInterview,
  stopInterview,
  getUserInterviews,
  generateInterviewReport
};