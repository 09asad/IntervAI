const Interview = require('../models/Interview');
const { generateReport } = require('../services/report.service');

// Start Interview
const startInterview = async (req, res, next) => {
  try {
    const { position, experience, difficulty } = req.body;

    const interview = new Interview({
      userId: req.user._id,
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
    next(error);
  }
};

// Stop Interview
const stopInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOneAndUpdate(
      {
        _id: req.params.interviewId,
        userId: req.user._id
      },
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
    next(error);
  }
};

// Get User Interviews
const getUserInterviews = async (req, res, next) => {
  try {
    if (req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    const interviews = await Interview.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.json({
      message: 'Interviews retrieved successfully',
      count: interviews.length,
      interviews
    });

  } catch (error) {
    next(error);
  }
};

// Generate Interview Report
const generateInterviewReport = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.interviewId,
      userId: req.user._id
    });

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
    next(error);
  }
};

module.exports = {
  startInterview,
  stopInterview,
  getUserInterviews,
  generateInterviewReport
};