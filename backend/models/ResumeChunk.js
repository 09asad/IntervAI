const mongoose = require('mongoose');

const resumeChunkSchema = new mongoose.Schema({

    resumeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resume',
        required: true,
        index: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    chunkIndex: {
        type: Number,
        required: true
    },

    text: {
        type: String,
        required: true
    },

    embedding: {
        type: [Number],
        required: true,
        validate: {
            validator: function (value) {
                return value.length === 768 &&
                    value.every(Number.isFinite);
            },
            message: 'Embedding must contain 768 valid numbers'
        }
    },

    embeddingModel: {
        type: String,
        required: true
    }

}, { timestamps: true });

resumeChunkSchema.index(
    { resumeId: 1, chunkIndex: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    'ResumeChunk',
    resumeChunkSchema
);