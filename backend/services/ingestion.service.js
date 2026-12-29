const ResumeChunk = require('../models/ResumeChunk');

const { chunkText } = require('../utils/textChunker');

const {
    generateEmbedding,
    EMBEDDING_MODEL
} = require('./embedding.service');

const ingestResume = async (resume) => {

    const chunks = chunkText(
        resume.extractedText,
        800,
        150
    );

    if (!chunks.length) {
        throw new Error('No resume chunks generated');
    }

    const documents = [];

    for (let i = 0; i < chunks.length; i++) {

        const embedding = await generateEmbedding(
            chunks[i],
            'RETRIEVAL_DOCUMENT'
        );

        documents.push({
            resumeId: resume._id,
            userId: resume.userId,
            chunkIndex: i,
            text: chunks[i],
            embedding,
            embeddingModel: EMBEDDING_MODEL
        });

        console.log(
            `Generated embedding ${i + 1}/${chunks.length}`
        );
    }

    try {
        await ResumeChunk.insertMany(documents);
    } catch (error) {
        await ResumeChunk.deleteMany({
            resumeId: resume._id,
            userId: resume.userId
        });

        throw error;
    }

    return {
        totalChunks: documents.length
    };
};

module.exports = { ingestResume };