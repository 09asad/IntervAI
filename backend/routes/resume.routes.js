const express = require('express');
const authenticate = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const { uploadResume } = require('../controllers/resume.controller');

const router = express.Router();

router.post(
    '/resume/upload',
    authenticate,
    upload.single('resume'),
    uploadResume
);

module.exports = router;