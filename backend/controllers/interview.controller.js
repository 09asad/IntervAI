const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const { generateReport } = require('../services/report.service');

// Start Interview
const startInterview = async (req, res, next) => {
  try {
    const {
      position,
      experience,
      difficulty,
      interviewMode = 'general',
      resumeId
    } = req.body;

    // Validate interview details
    if (
      typeof position !== 'string' ||
      !position.trim() ||
      !experience ||
      !difficulty
    ) {
      return res.status(400).json({
        message: 'Please fill in all interview details'
      });
    }

    // Validate experience
    if (!['Fresher', '1-2 years', '3-5 years', '5+ years'].includes(experience)) {
      return res.status(400).json({
        message: 'Invalid experience level'
      });
    }

    // Validate difficulty
    if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
      return res.status(400).json({
        message: 'Invalid difficulty level'
      });
    }

    // Validate interview mode
    if (!['general', 'resume'].includes(interviewMode)) {
      return res.status(400).json({
        message: 'Invalid interview mode'
      });
    }

    let verifiedResumeId = null;

    // Resume-based interview validation
    if (interviewMode === 'resume') {

      if (
        typeof resumeId !== 'string' ||
        !mongoose.isValidObjectId(resumeId)
      ) {
        return res.status(400).json({
          message: 'A valid resume ID is required'
        });
      }

      // Verify resume ownership
      const resume = await Resume.findOne({
        _id: resumeId,
        userId: req.user._id
      }).select('_id processingStatus');

      if (!resume) {
        return res.status(404).json({
          message: 'Resume not found'
        });
      }

      if (resume.processingStatus !== 'completed') {
        return res.status(409).json({
          message: 'Resume processing is incomplete. Please upload a processed resume.'
        });
      }

      verifiedResumeId = resume._id;
    }

    // Create interview
    const interview = await Interview.create({
      userId: req.user._id,
      position: position.trim(),
      experience,
      difficulty,
      interviewMode,
      resumeId: verifiedResumeId,
      isStart: true,
      chatTranscript: []
    });

    return res.status(201).json({
      message: 'Interview started',
      interviewId: interview._id,
      interviewMode: interview.interviewMode,
      resumeId: interview.resumeId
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