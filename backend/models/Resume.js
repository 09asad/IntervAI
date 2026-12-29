const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    fileName: {
        type: String,
        required: true
    },

    extractedText: {
        type: String,
        required: true
    },

    fileSize: {
        type: Number,
        required: true
    },
    processingStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },

    totalChunks: {
        type: Number,
        default: 0
    },

}, {
    timestamps: true
});

module.exports = mongoose.model('Resume', resumeSchema);