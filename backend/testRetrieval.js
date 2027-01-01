require('dotenv').config();

const mongoose = require('mongoose');

const Resume = require('./models/Resume');

const {
    retrieveRelevantChunks
} = require('./services/retrieval.service');

const testRetrieval = async () => {
    try {

        await mongoose.connect(process.env.MONGODB_URI);

        console.log('MongoDB Connected');

        // Find latest processed resume
        const resume = await Resume.findOne({
            processingStatus: 'completed'
        }).sort({ createdAt: -1 });

        if (!resume) {
            throw new Error('No processed resume found');
        }

        const query =
            'Explain your experience with Docker and AWS deployment';

        console.log('Resume:', resume.fileName);
        console.log('Query:', query);

        const results = await retrieveRelevantChunks(
            query,
            resume._id,
            resume.userId,
            3
        );

        console.log('Retrieved chunks:', results.length);

        results.forEach((chunk, index) => {

            console.log(`\n--- Result ${index + 1} ---`);

            console.log('Chunk Index:', chunk.chunkIndex);

            console.log('Score:', chunk.score.toFixed(4));

            console.log('Text:', chunk.text);
        });

    } catch (error) {

        console.error('Retrieval error:', error.message);

    } finally {

        await mongoose.disconnect();
    }
};

testRetrieval();