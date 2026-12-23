const express = require('express');

const {
  signup,
  login,
  getMe,
  logout
} = require('../controllers/auth.controller');

const authenticateUser = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/auth/me', authenticateUser, getMe);
router.post('/logout', logout);

module.exports = router;