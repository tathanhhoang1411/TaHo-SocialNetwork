import axios from 'axios'

/**
 * Hỏi AI qua API Pollinations.ai
 * @param {string} prompt Câu hỏi của người dùng
 * @param {AbortSignal} signal Signal để dừng request
 * @returns {Promise<string>} Câu trả lời từ AI
 */
export async function askAI(prompt, signal) {
    try {
        const response = await axios.get(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`, {
            signal: signal,
            // Thêm một số tham số nếu cần, mặc định pollinations trả về text/plain
            params: {
                model: 'openai', // Hoặc 'mistral', mặc định là openai
                seed: Math.floor(Math.random() * 1000)
            }
        })
        return response.data
    } catch (error) {
        if (axios.isCancel(error)) {
            console.log('AI request cancelled')
            throw error
        }
        console.error('AI API error:', error)
        return 'Xin lỗi, tôi đang gặp chút sự cố kỹ thuật. Vui lòng thử lại sau.'
    }
}
