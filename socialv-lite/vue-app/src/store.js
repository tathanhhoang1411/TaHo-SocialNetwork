import { reactive } from 'vue'

export const store = reactive({
    conversations: [],
    updateConversations(newConversations) {
        this.conversations = newConversations
    },
    markAsRead(conversationId) {
        const conv = this.conversations.find(c => String(c.id) === String(conversationId))
        if (conv) {
            conv.isUnread = false
            conv.unreadCount = 0
        }
    }
})
