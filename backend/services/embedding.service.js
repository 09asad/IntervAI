const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const EMBEDDING_MODEL =
    process.env.EMBEDDING_MODEL || 'gemini-embedding-001';

const EMBEDDING_DIMENSIONS =
    Number(process.env.EMBEDDING_DIMENSIONS || 768);

const generateEmbedding = async (
    text,
    taskType = 'RETRIEVAL_DOCUMENT'
) => {
    if (typeof text !== 'string' || !text.trim()) {
        throw new Error('Text is required for embedding');
    }

    const response = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: text,
        config: {
            taskType,
            outputDimensionality: EMBEDDING_DIMENSIONS
        }
    });

    const embedding = response.embeddings?.[0]?.values;

    if (
        !Array.isArray(embedding) ||
        embedding.length !== EMBEDDING_DIMENSIONS ||
        !embedding.every(Number.isFinite)
    ) {
        throw new Error('Invalid embedding generated');
    }

    // L2 normalization
    const magnitude = Math.sqrt(
        embedding.reduce((sum, value) => {
            return sum + value * value;
        }, 0)
    );

    if (!magnitude || !Number.isFinite(magnitude)) {
        throw new Error('Invalid embedding magnitude');
    }

    return embedding.map(value => value / magnitude);
};

module.exports = {
    generateEmbedding,
    EMBEDDING_MODEL,
    EMBEDDING_DIMENSIONS
};