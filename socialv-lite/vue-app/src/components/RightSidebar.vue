<template>
  <div class="right-sidebar-mini right-sidebar" style="overflow: visible !important;">
    <div class="right-sidebar-panel p-0" style="overflow: visible !important;">
      <div class="card shadow-none" style="overflow: visible !important; height: 100%;">
        <div class="card-body p-0" style="overflow: visible !important; height: 100%;">
          <div id="sidebar-scroll-container" class="p-3">
            <!-- Conversations (Groups/Private) -->
            <div v-if="conversations.length" class="mb-3">
              <h5 class="mb-3 font-size-14 text-uppercase">Conversations</h5>
              <div v-for="c in sortedConversations" :key="'conv-' + c.id" 
                   :class="['d-flex align-items-center cursor-pointer mb-3 conversation-entry', c.isUnread ? 'unread-item' : 'read-item']"
                   @click="handleOpenChat(c)">
                <div class="iq-profile-avatar status-online position-relative">
                  <img class="rounded-circle avatar-50" :src="c.img" alt="">
                  <span v-if="c.isUnread" class="unread-dot"></span>
                </div>
                <div class="ms-3 flex-grow-1">
                  <h6 :class="['mb-0', c.isUnread ? 'fw-bold text-primary font-size-15' : '']">{{ c.name }}</h6>
                  <p :class="['mb-0 font-size-12', c.isUnread ? 'text-blue fw-500' : 'text-secondary']">
                    {{ c.isUnread ? 'Tin nhắn mới' : 'Recent Activity' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Friends -->
            <div v-if="users.length">
              <h5 class="mb-3 font-size-14 text-uppercase">Friends</h5>
              <div v-for="u in users" :key="'friend-' + u.id" 
                   :class="['d-flex align-items-center cursor-pointer', 'mb-4']"
                   @click="handleOpenChat(u)">
                <div :class="['iq-profile-avatar', u.statusClass]">
                  <img class="rounded-circle avatar-50" :src="u.img" alt="">
                </div>
                <div class="ms-3">
                  <h6 class="mb-0">{{ u.name }}</h6>
                </div>
              </div>
            </div>
          </div>
          <div class="right-sidebar-toggle bg-primary text-white mt-3" @click="toggleSidebar">
            <i class="ri-arrow-left-line side-left-icon"></i>
            <i class="ri-arrow-right-line side-right-icon"><span class="ms-3 d-inline-block">Close Menu</span></i>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getFriendList } from '../api/friend'
import { getUserProfile } from '../api/auth'
import { getConversations } from '../api/chat'
import signalRService from '../services/signalR'

import { store } from '../store'

export default {
  name: 'RightSidebar',
  data() {
    return {
      users: [],
      // conversations: [], // Removed local state
      currentUserId: null,
      isSidebarClosed: false,
      search: '',
      processedMessageIds: new Set()
    }
  },
  computed: {
    conversations() {
        return store.conversations
    },
    sortedConversations() {
      // AI Chat luôn ở đầu, sau đó đến tin nhắn chưa đọc, cuối cùng là sắp xếp theo thời gian
      return [...this.conversations].sort((a, b) => {
        if (a.id === 'ai-chat') return -1
        if (b.id === 'ai-chat') return 1
        if (a.isUnread && !b.isUnread) return -1
        if (!a.isUnread && b.isUnread) return 1
        const dateA = new Date(a.lastMessageAt || 0)
        const dateB = new Date(b.lastMessageAt || 0)
        return dateB - dateA
      })
    },
  },
  mounted() {
    this.getCurrentUserId()
    this.fetchAllData()
    this.setupSignalR()
  },
  beforeUnmount() {
    if (this.signalRCallback) {
        signalRService.offReceiveMessage(this.signalRCallback)
    }
  },
  methods: {
    setupSignalR() {
        this.signalRCallback = (m) => {
            const convId = m.conversationId || m.ConversationId
            const senderId = m.senderId || m.SenderId
            
            // Highlight and move to top if it's from another person
            // Highlight and move to top if it's from another person
            if (senderId && String(senderId) !== String(this.currentUserId)) {
                // Avoid duplicate processing
                const msgId = m.id || m.Id || m.messageId || m.MessageId
                if (msgId && this.processedMessageIds.has(String(msgId))) return
                if (msgId) this.processedMessageIds.add(String(msgId))

                // Access store directly or via computed
                const conv = store.conversations.find(c => String(c.id) === String(convId))
                if (conv) {
                    conv.isUnread = true
                    if (typeof conv.unreadCount !== 'number') conv.unreadCount = 0
                    conv.unreadCount++
                    conv.lastMessageAt = m.createdAt || m.CreatedAt || new Date().toISOString()
                } else {
                    // Refresh if it's a completely new conversation we don't have in memory
                    this.fetchConversations()
                }
            }
        }
        signalRService.onReceiveMessage(this.signalRCallback)
    },
    toggleSidebar() {
      this.isSidebarClosed = !this.isSidebarClosed
      this.$emit('sidebar-toggle', this.isSidebarClosed)
    },
    async fetchAllData() {
        await Promise.all([
            this.fetchConversations(),
            this.fetchFriends()
        ])
    },
    getCurrentUserId() {
        const token = localStorage.getItem('token')
        if (token) {
            try {
                const base64Url = token.split('.')[1]
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
                const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
                }).join(''))
                const decoded = JSON.parse(jsonPayload)
                this.currentUserId = decoded.id || decoded.nameid || decoded.UserID || decoded.sub
            } catch (e) {
                console.error('Failed to decode token in Sidebar:', e)
            }
        }
    },
    async fetchConversations() {
      try {
        const res = await getConversations()
        let data = (Array.isArray(res) ? res : (res.data || res.success && res.data || []))

        if (data && data.length > 0) {
          const uniqueMap = new Map()
          const groupChats = []

          data.forEach(c => {
            const participants = c.participants || []
            const isGroup = participants.length > 2 || (c.title && c.title !== 'tin nhắn riêng' && c.title !== '')
            
            if (isGroup) {
              groupChats.push(c)
            } else {
              const partner = participants.find(p => String(p.userId) !== String(this.currentUserId))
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
            const isGroup = participants.length > 2 || (c.title && c.title !== 'tin nhắn riêng' && c.title !== '')
            let partner = (participants.length === 2 && this.currentUserId) ? participants.find(p => String(p.userId) !== String(this.currentUserId)) : null
            
            let name = c.title
            let img = c.avatar || (partner ? partner.avatar : null)

            if (!isGroup && partner) {
                try {
                    const profileRes = await getUserProfile(partner.userId)
                    if (profileRes?.success && profileRes.data) {
                        const u = profileRes.data
                        name = `${u.firstName || u.FirstName || ''} ${u.lastName || u.LastName || ''}`.trim() || u.username || u.Username || partner.username || name
                        if (u.avatar || u.Avatar) img = u.avatar || u.Avatar
                    }
                } catch (err) { if (!name) name = partner.username || 'Private Chat' }
            }

            if (!name) name = isGroup ? 'Group Chat' : 'Private Chat'
            if (!img) img = '/assets/images/user/01.jpg'
            if (img && typeof img === 'string' && !img.startsWith('http') && !img.startsWith('/')) img = '/' + img

            return {
              id: c.id,
              img: this.getAvatar(img),
              name: name,
              role: 'Conversation',
              statusClass: 'status-online',
              receiverId: partner ? partner.userId : null,
              isGroup: isGroup,
              lastMessageAt: c.lastMessageAt,
              isUnread: c.unreadCount > 0 || c.isUnread || false,
              unreadCount: 0
            }
          })
          
          const mapped = await Promise.all(mappedPromises)
          store.updateConversations(mapped)
        } else {
            store.updateConversations([])
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err)
        store.updateConversations([])
      }
    },
    async fetchFriends() {
      try {
        const res = await getFriendList()
        if (res && res.success && res.data) {
          const profilePromises = res.data.map(async (friend) => {
            // Identify which one is the friend (the one that is NOT me)
            const sId = friend.senderId || friend.SenderId
            const rId = friend.receiverId || friend.ReceiverId
            
            const userId = (String(sId) === String(this.currentUserId)) ? rId : sId
            
            // Skip if the friend ID is missing or somehow matches me
            if (!userId || String(userId) === String(this.currentUserId)) return null

            try {
              const profileRes = await getUserProfile(userId)
              if (profileRes?.success && profileRes.data) {
                const u = profileRes.data
                return {
                  id: userId,
                  img: this.getAvatar(u.avatar || u.Avatar),
                  name: `${u.firstName || u.FirstName || ''} ${u.lastName || u.LastName || ''}`.trim() || u.username || u.Username || `User ${userId}`,
                  role: 'Friend',
                  statusClass: 'status-online'
                }
              }
            } catch (err) { }
            return null
          })
          const profiles = await Promise.all(profilePromises)
          this.users = profiles.filter(p => p !== null)
        }
      } catch (err) { console.error('Failed to fetch friend list:', err) }
    },
    getAvatar(avatarPath) {
        if (!avatarPath) return '/assets/images/user/1.jpg';
        if (avatarPath.startsWith('http') || avatarPath.startsWith('assets') || avatarPath.startsWith('/assets')) return avatarPath;
        if (avatarPath.startsWith('Uploads/')) {
            return `${import.meta.env.VITE_API_URL}/Chat/images/${avatarPath}`;
        }
        const baseUrl = import.meta.env.VITE_IMG_URL || '';
        return `${baseUrl}/${avatarPath}`;
    },
    handleOpenChat(item) {
        if (item.role === 'Conversation') {
            store.markAsRead(item.id)
        }
        
        if (item.role === 'Friend') {
            const existingConv = this.conversations.find(c => !c.isGroup && String(c.receiverId) === String(item.id))
            this.$emit('open-chat', existingConv ? { ...item, conversationId: existingConv.id } : item)
        } else {
            this.$emit('open-chat', item)
        }
    }
  }
}
</script>

<style>
/* Global-style override for the sidebar scrollbar (NOT scoped) */
/* Global-style override for the sidebar scrollbar (NOT scoped) */
#sidebar-scroll-container {
  height: calc(100vh - 100px) !important; /* Adjusted height */
  overflow-y: auto !important; /* Show scrollbar only when needed, or use scroll to force */
  overflow-x: hidden !important;
  padding-bottom: 50px !important; /* Space for bottom elements */
  display: block !important;
  scrollbar-width: thin; /* Firefox */
  scrollbar-color: #999 #f1f1f1; /* Firefox */
}

/* Force scrollbar visibility for Webkit */
#sidebar-scroll-container::-webkit-scrollbar {
  width: 6px !important; /* Slightly thinner for sleek look */
  background-color: transparent !important;
}

#sidebar-scroll-container::-webkit-scrollbar-track {
  background: transparent !important;
}

#sidebar-scroll-container::-webkit-scrollbar-thumb {
  background: #bbb !important;
  border-radius: 4px !important;
}

#sidebar-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #888 !important;
}

.cursor-pointer {
  cursor: pointer;
}

/* Unread & Read highlight/dim status */
.unread-item {
  opacity: 1 !important;
}

.read-item {
  opacity: 0.8 !important; /* Dimmed 20% */
  transition: opacity 0.3s ease;
}

.read-item:hover {
  opacity: 1 !important;
}

.unread-dot {
  position: absolute;
  top: 0;
  right: 0;
  width: 12px;
  height: 12px;
  background-color: #0084ff;
  border: 2px solid #fff;
  border-radius: 50%;
  z-index: 2;
}

.text-blue {
  color: #0084ff !important;
}

.fw-500 {
  font-weight: 500;
}
</style>
