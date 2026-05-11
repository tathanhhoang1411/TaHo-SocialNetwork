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
            lastMessage: 'Ready to assist you!',
            lastMessageAt: new Date().toISOString()
        }
    ],
    theme: localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    targetCommentId: null, // For highlighting specific comments after navigation
    updateConversations(newConversations) {
        const aiEntry = this.conversations.find(c => c.id === 'ai-chat')
        this.conversations = aiEntry ? [aiEntry, ...newConversations] : newConversations
    },
    async fetchConversations() {
        try {
            const { getConversations } = await import('./api/chat')
            const { getUserProfile } = await import('./api/auth')
            const { getAvatar } = await import('./utils/avatar')

            const token = localStorage.getItem('token')
            let currentUserId = null
            if (token) {
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId
            }

            const res = await getConversations(0, 50)
            const data = (Array.isArray(res) ? res : (res.data || res.success && res.data || []))

            if (data.length > 0) {
                console.log('[Store] Full Keys Of First Conv:', Object.keys(data[0]))
                if (data[0].lastMessage) console.log('[Store] lastMessage keys:', Object.keys(data[0].lastMessage))
                if (data[0].participants && data[0].participants.length > 0) console.log('[Store] First Participant keys:', Object.keys(data[0].participants[0]))
                console.log('[Store] Sample Data Mapping:', data.slice(0, 3).map(c => ({ id: c.id, unread: c.unreadCount, lastMsg: !!c.lastMessage })))
            }

            if (data && data.length > 0) {
                const uniqueMap = new Map()
                const groupChats = []

                data.forEach(c => {
                    const participants = c.participants || []
                    const isGroup = participants.length > 2 || (c.title && c.title !== 'tin nhắn riêng' && c.title !== 'private message' && c.title !== '')
                    if (isGroup) {
                        groupChats.push(c)
                    } else if (currentUserId) {
                        const partner = participants.find(p => String(p.userId) !== String(currentUserId))
                        const partnerId = partner ? String(partner.userId) : 'unknown'
                        const currentAt = new Date(c.lastMessageAt || 0).getTime()
                        const existing = uniqueMap.get(partnerId)
                        const existingAt = existing ? new Date(existing.lastMessageAt || 0).getTime() : -1
                        if (currentAt > existingAt) uniqueMap.set(partnerId, c)
                    }
                })

                const finalPool = [...groupChats, ...uniqueMap.values()]
                const mappedPromises = finalPool.map(async (c) => {
                    const participants = c.participants || []
                    const isGroup = participants.length > 2 || (c.title && c.title !== 'tin nhắn riêng' && c.title !== 'private message' && c.title !== '')
                    let partner = (participants.length === 2 && currentUserId) ? participants.find(p => String(p.userId) !== String(currentUserId)) : null

                    let name = c.title
                    let img = c.avatar || (partner ? partner.avatar : null)

                    if (!isGroup && partner) {
                        try {
                            const profileRes = await getUserProfile(partner.userId)
                            if (profileRes?.success && profileRes.data) {
                                const u = profileRes.data
                                const lastName = u.lastName || u.LastName || ''
                                const firstName = u.firstName || u.FirstName || ''
                                name = (lastName || firstName) ? `${lastName} ${firstName}`.trim() : (u.username || u.Username || partner.username || name)
                                if (u.avatar || u.Avatar) img = u.avatar || u.Avatar
                            }
                        } catch (err) { }
                    }

                    if (!name) name = isGroup ? 'Group Chat' : 'Private Chat'
                    if (!img) img = '/assets/images/user/1.jpg'

                    // Aggressive unread detection
                    const isUnread = (c.isRead === false) || (c.is_read === false) || (c.IsRead === false) ||
                        (Number(c.unreadCount) > 0) || (Number(c.unread_count) > 0) || (Number(c.UnreadCount) > 0) || (Number(c.unread_messages_count) > 0) ||
                        (c.lastMessage && (c.lastMessage.isRead === false || c.lastMessage.IsRead === false)) ||
                        (c.isUnread === true)

                    // Robust unread count mapping
                    const uCount = Number(c.unreadCount ?? c.UnreadCount ?? c.unread_count ?? c.unread_messages_count ?? c.CountUnread ?? (isUnread ? 1 : 0))

                    // Final Check: If I was the sender, and it's 1, it's probably NOT unread for ME
                    const lastSender = c.lastMessage ? (c.lastMessage.senderId || c.lastMessage.SenderId) : null
                    const effectivelyUnread = isUnread && (lastSender && String(lastSender) !== String(currentUserId))
                    const finalCount = effectivelyUnread ? uCount : 0

                    return {
                        id: c.id,
                        img: getAvatar(partner ? partner.userId : null, img),
                        name: name,
                        role: 'Conversation',
                        statusClass: 'status-online',
                        receiverId: partner ? partner.userId : null,
                        isGroup: isGroup,
                        participants: participants.map(p => {
                            const target = p.user || p.User || p.friend || p.Friend || p
                            const firstName = target.firstName || target.FirstName || ''
                            const lastName = target.lastName || target.LastName || ''
                            const fullName = `${lastName} ${firstName}`.trim()
                            const username = target.username || target.Username || target.userName || target.UserName

                            return {
                                id: p.userId || p.id || target.id || target.userId,
                                name: fullName || username || 'Member',
                                avatar: target.avatar || target.Avatar,
                                firstName: firstName,
                                lastName: lastName,
                                username: username
                            }
                        }),
                        lastMessageAt: c.lastMessageAt || (c.lastMessage ? (c.lastMessage.createdAt || c.lastMessage.CreatedAt || c.lastMessage.timestamp) : null),
                        isUnread: effectivelyUnread,
                        unreadCount: effectivelyUnread ? uCount : 0,
                        latestMessageId: c.lastMessage ? (c.lastMessage.id || c.lastMessage.messageId || c.lastMessage.Id || c.lastMessage.MessageId) : null,
                        lastSenderId: lastSender
                    }
                })

                const mapped = await Promise.all(mappedPromises)
                
                // System-wide Bulk Enrichment for any participants missing names
                try {
                    const { getBulkProfiles } = await import('./api/auth')
                    const missingNameIds = new Set()
                    mapped.forEach(c => {
                        if (c.participants) {
                            c.participants.forEach(p => {
                                if (!p.firstName && !p.lastName) missingNameIds.add(p.id)
                            })
                        }
                    })
                    
                    if (missingNameIds.size > 0) {
                        const res = await getBulkProfiles(Array.from(missingNameIds))
                        if (res && res.success && Array.isArray(res.data)) {
                            const profileMap = {}
                            res.data.forEach(u => { profileMap[u.userId || u.id || u.UserId] = u })
                            
                            mapped.forEach(c => {
                                if (c.participants) {
                                    c.participants.forEach(p => {
                                        const u = profileMap[p.id]
                                        if (u && (u.firstName || u.lastName || u.FirstName || u.LastName)) {
                                            p.firstName = u.firstName || u.FirstName || ''
                                            p.lastName = u.lastName || u.LastName || ''
                                            p.name = `${p.lastName} ${p.firstName}`.trim()
                                        }
                                    })
                                }
                            })
                        }
                    }
                } catch (e) {
                    console.error('[Store] Global bulk enrichment failed:', e)
                }

                this.updateConversations(mapped)

                // Trigger recovery for conversations that are unread
                this.recoverUnreadCounts(currentUserId)
            }
        } catch (err) {
            console.error('[Store] Failed to fetch conversations:', err)
        }
    },
    async recoverUnreadCounts(currentUserId) {
        if (!currentUserId) return

        const unreadConvs = this.conversations.filter(c => c.isUnread && c.id !== 'ai-chat')
        if (unreadConvs.length === 0) return

        const { getChatMessages } = await import('./api/chat')

        for (const conv of unreadConvs) {
            try {
                // Fetch last 50 messages to count unread ones accurately
                const res = await getChatMessages(conv.id, 0, 50)
                const messages = Array.isArray(res) ? res : (res.data || res.success && res.data || [])

                // Filter messages sent by others that have isRead === false
                const trueUnread = messages.filter(m => {
                    const senderId = m.senderId || m.SenderId
                    const isRead = m.isRead ?? m.IsRead ?? true
                    return String(senderId) !== String(currentUserId) && isRead === false
                })

                if (trueUnread.length > 0) {
                    conv.unreadCount = trueUnread.length
                    conv.isUnread = true
                    // console.log(`[Store] Recovered count for conv ${conv.id}: ${conv.unreadCount}`)
                } else if (conv.unreadCount === 1) {
                    // If backend said it's unread but we found no unread messages in the batch,
                    // keep it at 1 as a fallback or clear if we are confident
                }
            } catch (e) {
                console.error(`[Store] Failed to recover count for conv ${conv.id}:`, e)
            }
        }
    },
    async markAsRead(conversationId, latestMessageId = null) {
        const conv = this.conversations.find(c => String(c.id) === String(conversationId))
        if (conv) {
            conv.isUnread = false
            conv.unreadCount = 0

            // Sync with backend if a message ID is provided
            if (latestMessageId) {
                try {
                    const { updateMessageReadStatus } = await import('./api/chat')
                    await updateMessageReadStatus(latestMessageId, true)
                } catch (e) { }
            }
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
    },
    // Global Online Status System
    onlineUserIds: new Set(),
    setOnlineUsers(userIds) {
        this.onlineUserIds = new Set(userIds.map(id => String(id)))
        // console.log('[Store] Initial online users:', this.onlineUserIds.size)
    },
    setUserOnline(userId) {
        if (!userId) return
        this.onlineUserIds.add(String(userId))
    },
    setUserOffline(userId) {
        if (!userId) return
        this.onlineUserIds.delete(String(userId))
    },
    isUserOnline(userId) {
        if (!userId) return false
        return this.onlineUserIds.has(String(userId))
    }
})
