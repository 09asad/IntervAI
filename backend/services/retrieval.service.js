const mongoose = require('mongoose');
const ResumeChunk = require('../models/ResumeChunk');

const {
    generateEmbedding,
    EMBEDDING_MODEL
} = require('./embedding.service');

const retrieveRelevantChunks = async (
    query,
    resumeId,
    userId,
    limit = 3
) => {

    const filter = {
        resumeId: new mongoose.Types.ObjectId(resumeId),
        userId: new mongoose.Types.ObjectId(userId),
        embeddingModel: EMBEDDING_MODEL
    };

    console.log('Database:', mongoose.connection.name);
    console.log('Collection:', ResumeChunk.collection.name);
    console.log('Search filter:', filter);

    // Check whether matching chunks exist in MongoDB
    const count = await ResumeChunk.countDocuments(filter);

    console.log('Matching stored chunks:', count);

    const sample = await ResumeChunk.findOne(filter).lean();

    console.log(
        'Stored embedding dimensions:',
        sample?.embedding?.length
    );

    // Generate query embedding
    const queryEmbedding = await generateEmbedding(
        query,
        'RETRIEVAL_QUERY'
    );

    console.log(
        'Query embedding dimensions:',
        queryEmbedding.length
    );

    const results = await ResumeChunk.aggregate([
        {
            $vectorSearch: {
                index: 'resume_vector_index',
                path: 'embedding',
                queryVector: queryEmbedding,
                numCandidates: 100,
                limit,
                filter
            }
        },
        {
            $project: {
                _id: 0,
                text: 1,
                chunkIndex: 1,
                score: {
                    $meta: 'vectorSearchScore'
                }
            }
        }
    ]);

    console.log('Vector search results:', results.length);

    return results;
};

module.exports = { retrieveRelevantChunks };