require('dotenv').config();

const {
    generateEmbedding
} = require('./services/embedding.service');

const testEmbedding = async () => {
    try {
        const text =
            'I deployed a MERN application using Docker and AWS EC2';

        const embedding = await generateEmbedding(text);

        console.log('Text:', text);

        console.log(
            'Embedding dimensions:',
            embedding.length
        );

        console.log(
            'First 10 values:',
            embedding.slice(0, 10)
        );

        console.log('Embedding generated successfully');

    } catch (error) {
        console.error('Embedding error:', error.message);
    }
};

testEmbedding();