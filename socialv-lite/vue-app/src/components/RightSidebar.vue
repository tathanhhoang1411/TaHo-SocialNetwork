<template>
  <div class="right-sidebar-mini right-sidebar">
    <div class="right-sidebar-panel p-0">
      <div class="card shadow-none m-0 h-100">
        <div class="card-body p-0 h-100 overflow-hidden">
          <div id="sidebar-scroll-container" class="p-3">
            <!-- Conversations (Groups/Private) -->
            <div v-if="conversations.length" class="mb-3">
              <h5 class="mb-3 font-size-14 text-uppercase">Conversations</h5>
              <div v-for="c in sortedConversations" :key="'conv-' + c.id" 
                   :class="['d-flex align-items-center cursor-pointer mb-3 conversation-entry', c.isUnread ? 'unread-item' : 'read-item']"
                   @click="handleOpenChat(c)">
                <div class="iq-profile-avatar status-online position-relative cursor-pointer" @click.stop="goToUserProfile(c)">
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
            
            <div v-if="convLoading" class="text-center p-2 mb-3">
                 <div class="spinner-border text-primary spinner-border-sm" role="status">
                     <span class="visually-hidden">Loading...</span>
                 </div>
            </div>

            <!-- Friends section removed -->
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
import { getUserProfile } from '../api/auth'
import { getConversations } from '../api/chat'
import signalRService from '../services/signalR'
import { getAvatar } from '../utils/avatar'

import { store } from '../store'

export default {
  name: 'RightSidebar',
  data() {
    return {
      // conversations: [], // Removed local state
      currentUserId: null,
      isSidebarClosed: false,
      search: '',
      processedMessageIds: new Set(),
      
      // Pagination
      convPage: 0,
      convLoading: false,
      convHasMore: true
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
        return new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0)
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
    handleScroll(e) {
        const { scrollTop, scrollHeight, clientHeight } = e.target
        if (scrollTop + clientHeight >= scrollHeight - 20) {
            if (!this.convLoading && this.convHasMore) {
                this.fetchConversations(true)
            }
        }
    },
    checkInfiniteScroll() {
        // Automatically load more if content is less than container height
        const container = this.$el.querySelector('#sidebar-scroll-container')
        if (container) {
            if (container.scrollHeight <= container.clientHeight && !this.convLoading && this.convHasMore) {
                this.fetchConversations(true)
            }
        }
    },
    setupSignalR() {
        this.signalRCallback = (m) => {
            const convId = m.conversationId || m.ConversationId
            const senderId = m.senderId || m.SenderId
            
            if (senderId && String(senderId) !== String(this.currentUserId)) {
                const msgId = m.id || m.Id || m.messageId || m.MessageId
                if (msgId && this.processedMessageIds.has(String(msgId))) return
                if (msgId) this.processedMessageIds.add(String(msgId))

                const conv = store.conversations.find(c => String(c.id) === String(convId))
                if (conv) {
                    conv.isUnread = true
                    if (typeof conv.unreadCount !== 'number') conv.unreadCount = 0
                    conv.unreadCount++
                    conv.lastMessageAt = m.createdAt || m.CreatedAt || new Date().toISOString()
                } else {
                    this.fetchConversations(false) // Reload if new conversation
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
            this.fetchConversations(false)
        ])
    },
    updated() {
        this.checkInfiniteScroll()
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
    async fetchConversations(loadMore = false) {
      if (this.convLoading) return
      
      if (!loadMore) {
          this.convPage = 0
          this.convHasMore = true
          // Wait, if we clear store.conversations here, it might flash. 
          // But infinite scroll usually starts fresh.
          // Store functionality might be shared, but RightSidebar seems to correspond to the global conversation list.
          // Let's assume we can clear it on initial load.
          if (this.convPage === 0) {
             // We can keep existing data until new data arrives to avoid flicker, 
             // OR we just clear it if we want to be strict pagination.
             // Given functionality, let's NOT clear immediately to avoid flicker error, 
             // but we will simplify overwrite logic.
          }
      }

      this.convLoading = true
      try {
        const skip = this.convPage * 10
        const take = 10
        const res = await getConversations(skip, take)
        let data = (Array.isArray(res) ? res : (res.data || res.success && res.data || []))

        if (data.length < take) {
            this.convHasMore = false
        }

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
            if (!img) img = '/assets/images/user/1.jpg'
            if (img && typeof img === 'string' && !img.startsWith('http') && !img.startsWith('/')) img = '/' + img

            return {
              id: c.id,
              img: getAvatar(partner ? partner.userId : null, img),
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
          
          if (loadMore) {
              // Append to store
              store.updateConversations([...store.conversations, ...mapped])
          } else {
              // Replace store
              store.updateConversations(mapped)
          }

          if (data.length > 0) {
              this.convPage++
          }
        } 
      } catch (err) {
        console.error('Failed to fetch conversations:', err)
        if (!loadMore) store.updateConversations([])
        this.convHasMore = false
      } finally {
        this.convLoading = false
      }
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
    },
    goToUserProfile(item) {
        if (item.id === 'ai-chat' || item.isGroup) return
        
        const targetId = item.receiverId || item.id
        if (!targetId) return
        
        if (String(targetId) === String(this.currentUserId)) {
            this.$router.push('/profile')
        } else {
            this.$router.push('/search-result/' + targetId)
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
  overflow-y: scroll !important; /* FORCE SCROLLBAR VISIBILITY */
  overflow-x: hidden !important;
  padding-bottom: 50px !important; /* Space for bottom elements */
  display: block !important;
  scrollbar-width: thin; /* Firefox */
  scrollbar-color: #666 #f1f1f1; /* Firefox - Darker thumb */
}

/* Force scrollbar visibility for Webkit */
#sidebar-scroll-container::-webkit-scrollbar {
  width: 8px !important; /* Thicker for visibility */
  background-color: transparent !important;
}

#sidebar-scroll-container::-webkit-scrollbar-track {
  background: transparent !important;
}

#sidebar-scroll-container::-webkit-scrollbar-thumb {
  background: #666 !important; /* Darker grey */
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
