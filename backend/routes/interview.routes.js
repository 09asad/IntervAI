const express = require('express');

const {
  startInterview,
  stopInterview,
  getUserInterviews,
  generateInterviewReport
} = require('../controllers/interview.controller');

const authenticateUser = require('../middlewares/auth.middleware');

const router = express.Router();

// Protect all interview routes
router.use(authenticateUser);

router.post('/interview/start', startInterview);

router.post('/interview/stop/:interviewId', stopInterview);

router.get('/interviews/user/:userId', getUserInterviews);

router.post('/interview/report/:interviewId', generateInterviewReport);

module.exports = router;