const { PDFParse } = require('pdf-parse');

const extractResumeText = async (buffer) => {
    const parser = new PDFParse({
        data: buffer
    });

    try {
        const result = await parser.getText();

        const text = result.text.trim();

        if (!text) {
            throw new Error('No readable text found in resume');
        }

        return text;

    } finally {
        await parser.destroy();
    }
};

module.exports = { extractResumeText };