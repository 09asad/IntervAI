const Resume = require('../models/Resume');
const { extractResumeText } = require('../services/resume.service');

const uploadResume = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload a PDF resume'
            });
        }

        const extractedText = await extractResumeText(
            req.file.buffer
        );

        const resume = await Resume.create({
            userId: req.user._id,
            fileName: req.file.originalname,
            extractedText,
            fileSize: req.file.size
        });

        return res.status(201).json({
            message: 'Resume uploaded successfully',
            resume: {
                id: resume._id,
                fileName: resume.fileName,
                fileSize: resume.fileSize,
                createdAt: resume.createdAt
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { uploadResume };