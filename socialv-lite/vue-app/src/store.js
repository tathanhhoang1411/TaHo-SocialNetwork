import { reactive } from 'vue'

export const store = reactive({
    conversations: [
        {
            id: 'ai-chat',
            name: 'AI Chat',
            img: '/assets/images/user/1.jpg',
            isAI: true,
            isUnread: false,
            unreadCount: 0,
            lastMessage: 'Sẵn sàng trả lời bạn!',
            lastMessageAt: new Date().toISOString()
        }
    ],
    theme: localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    updateConversations(newConversations) {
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
    },
    newsfeedRefreshKey: 0,
    triggerNewsfeedRefresh() {
        this.newsfeedRefreshKey++
    },
    // Global Notifications System
    notifications: [],
    addNotification(message, type = 'info', timeout = 4000) {
        const id = Date.now()
        this.notifications.push({ id, message, type })
        if (timeout > 0) {
            setTimeout(() => {
                this.removeNotification(id)
            }, timeout)
        }
    },
    removeNotification(id) {
        this.notifications = this.notifications.filter(n => n.id !== id)
    },
    // Custom Confirmation System
    confirmState: {
        show: false,
        title: '',
        message: '',
        resolve: null
    },
    showConfirm(message, title = 'Confirm') {
        this.confirmState.show = true
        this.confirmState.title = title
        this.confirmState.message = message
        return new Promise((resolve) => {
            this.confirmState.resolve = resolve
        })
    },
    hideConfirm(result) {
        this.confirmState.show = false
        if (this.confirmState.resolve) {
            this.confirmState.resolve(result)
            this.confirmState.resolve = null
        }
    },
    // Global Lightbox System
    lightboxState: {
        show: false,
        image: ''
    },
    showLightbox(imageUrl) {
        this.lightboxState.image = imageUrl
        this.lightboxState.show = true
    },
    hideLightbox() {
        this.lightboxState.show = false
        this.lightboxState.image = ''
    }
})
