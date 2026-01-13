import { reactive } from 'vue'

export const store = reactive({
    conversations: [
        {
            id: 'ai-chat',
            name: 'AI Chat',
            img: '/assets/images/user/1.jpg', // Có thể dùng ảnh khác nếu muốn
            isAI: true,
            isUnread: false,
            unreadCount: 0,
            lastMessage: 'Sẵn sàng trả lời bạn!',
            lastMessageAt: new Date().toISOString()
        }
    ],
    theme: localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    updateConversations(newConversations) {
        // Giữ lại AI Chat và gộp với dữ liệu mới
        const aiEntry = this.conversations.find(c => c.id === 'ai-chat')
        this.conversations = aiEntry ? [aiEntry, ...newConversations] : newConversations
    },
    markAsRead(conversationId) {
        const conv = this.conversations.find(c => String(c.id) === String(conversationId))
        if (conv) {
            conv.isUnread = false
            conv.unreadCount = 0
        }
    },
    setTheme(newTheme) {
        this.theme = newTheme
        localStorage.setItem('theme', newTheme)
        if (newTheme === 'dark') {
            document.body.classList.add('dark-mode')
        } else {
            document.body.classList.remove('dark-mode')
        }
    }
})
