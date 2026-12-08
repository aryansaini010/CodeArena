import axios from 'axios';

export const executeCode = async (languageId: number, sourceCode: string, stdin: string) => {
    const judgeUrl = process.env.JUDGE0_API_URL;
    if (!judgeUrl) {
        throw new Error('JUDGE0_API_URL is not configured');
    }

    try {
        const response = await axios.post(`${judgeUrl}/submissions/?base64_encoded=false&wait=true`, {
            source_code: sourceCode,
            language_id: languageId,
            stdin: stdin
        });
        
        return response.data;
    } catch (error) {
        console.error('Judge0 API Error:', error);
        throw new Error('Code execution failed');
    }
};
