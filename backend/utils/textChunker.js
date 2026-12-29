const chunkText = (text, chunkSize = 800, overlap = 150) => {
    if (typeof text !== 'string' || !text.trim()) {
        return [];
    }

    if (
        !Number.isInteger(chunkSize) ||
        !Number.isInteger(overlap) ||
        chunkSize <= 0 ||
        overlap < 0 ||
        overlap >= chunkSize
    ) {
        throw new Error('Invalid chunk size or overlap');
    }

    const cleanText = text.replace(/\s+/g, ' ').trim();

    const chunks = [];

    let start = 0;

    while (start < cleanText.length) {

        const end = Math.min(
            start + chunkSize,
            cleanText.length
        );

        const chunk = cleanText.slice(start, end);

        chunks.push(chunk);

        if (end === cleanText.length) {
            break;
        }

        start = end - overlap;
    }

    return chunks;
};

module.exports = { chunkText };