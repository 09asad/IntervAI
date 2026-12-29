const Resume = require('../models/Resume');

const {
    extractResumeText
} = require('../services/resume.service');

const {
    ingestResume
} = require('../services/ingestion.service');

const uploadResume = async (req, res, next) => {

    let resume = null;

    try {

        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload a PDF resume'
            });
        }

        // Extract PDF text
        const extractedText = await extractResumeText(
            req.file.buffer
        );

        // Store original resume
        resume = await Resume.create({
            userId: req.user._id,
            fileName: req.file.originalname,
            extractedText,
            fileSize: req.file.size,
            processingStatus: 'processing'
        });

        // Generate and store embeddings
        const result = await ingestResume(resume);

        resume.processingStatus = 'completed';
        resume.totalChunks = result.totalChunks;

        await resume.save();

        return res.status(201).json({
            message: 'Resume uploaded successfully',
            resume: {
                id: resume._id,
                fileName: resume.fileName,
                fileSize: resume.fileSize,
                processingStatus: resume.processingStatus,
                totalChunks: resume.totalChunks,
                createdAt: resume.createdAt
            }
        });

    } catch (error) {

        if (resume) {
            try {
                await Resume.findByIdAndUpdate(
                    resume._id,
                    { processingStatus: 'failed' }
                );
            } catch (updateError) {
                console.error(
                    'Failed to update resume status:',
                    updateError.message
                );
            }
        }

        next(error);
    }
};

module.exports = { uploadResume };