const express = require('express');
const { getUser } = require('../controllers/user.controller');
const authenticateUser = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/user/:userId', authenticateUser, getUser);

module.exports = router;