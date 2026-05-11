<template>
  <div class="right-sidebar-mini right-sidebar">
    <div class="right-sidebar-panel p-0">
      <div class="card shadow-none m-0 h-100">
        <div class="card-body p-0 h-100" style="overflow-x: hidden !important;">
          <div id="sidebar-scroll-container" class="p-3">
            <!-- Conversations (Groups/Private) -->
            <div v-if="conversations.length" class="mb-3">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <h5 class="m-0 font-size-14 text-uppercase d-flex align-items-center" style="line-height: 1;">
                   <span style="margin-top: 1px;">Chat</span> 
                   <span class="badge bg-soft-primary text-primary ms-2" style="font-size: 11px; padding: 4px 6px; line-height: 1; display: inline-flex; align-items: center; justify-content: center;">{{ conversations.length }}</span>
                </h5>
                <button class="btn btn-primary btn-sm btn-circle-mini shadow-primary" @click="showGroupModal = true" title="New Group">
                  <i class="ri-add-line"></i>
                </button>
              </div>
              
              <!-- Local Search -->
              <div class="mb-3 position-relative">
                <i class="ri-search-line position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"></i>
                <input type="text" 
                       class="form-control form-control-sm bg-soft-primary border-0" 
                       placeholder="Search name..." 
                       v-model="search"
                       style="border-radius: 8px; padding-left: 35px; height: 38px;">
                <i v-if="search" class="ri-close-circle-fill position-absolute top-50 end-0 translate-middle-y me-3 text-secondary cursor-pointer" @click="search = ''" style="z-index: 5;"></i>
              </div>
              <div class="conversation-list-scroll" 
                   @scroll="handleInternalScroll"
                   style="height: calc(100vh - 150px); overflow-y: auto; padding-right: 5px;">
                <div v-for="c in pagedConversations" :key="'conv-' + c.id" 
                     :class="['d-flex align-items-center cursor-pointer mb-3 conversation-entry', c.isUnread ? 'unread-item' : 'read-item']"
                     @click="handleOpenChat(c)">
                  <div :class="['iq-profile-avatar', 'position-relative', 'cursor-pointer', (c.id === 'ai-chat' || store.isUserOnline(c.receiverId) || c.isGroup) ? 'status-online' : 'status-offline']" @click.stop="goToUserProfile(c)">
                    <!-- Composite Avatar for Groups -->
                    <div v-if="c.isGroup && c.participants && c.participants.length > 0" class="composite-avatar-sidebar">
                      <img v-for="(p, i) in c.participants.slice(0, 4)" :key="p.id" 
                           :src="getAvatar(p.id, p.avatar)" 
                           :class="'comp-sidebar-img-' + i"
                           alt="member">
                    </div>
                    <img v-else class="rounded-circle avatar-50" :src="c.img" alt="">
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
    
    <!-- Group Creation Modal -->
    <CreateGroupModal :show="showGroupModal" @close="showGroupModal = false" @success="onGroupCreated" />
  </div>
</template>

<script>
import { getUserProfile } from '../api/auth'
import { getConversations } from '../api/chat'
import signalRService from '../services/signalR'
import { getAvatar } from '../utils/avatar'
import CreateGroupModal from './CreateGroupModal.vue'

import { store } from '../store'

export default {
  name: 'RightSidebar',
  components: { CreateGroupModal },
  data() {
    return {
      // conversations: [], // Removed local state
      currentUserId: null,
      isSidebarClosed: false,
      search: '',
      processedMessageIds: new Set(),
      showGroupModal: false,
      
      // Pagination
      convPage: 0,
      convLoading: false,
      convHasMore: true,
      visibleCount: 20
    }
  },
  watch: {
    search() {
      // Reset lazy load when searching
      this.visibleCount = 20
    }
  },
  computed: {
    store() {
      return store
    },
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
        
        const timeA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0
        const timeB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0
        
        return timeB - timeA
      })
    },
    filteredConversations() {
      const query = (this.search || '').toLowerCase().trim()
      if (!query) return this.sortedConversations
      return this.sortedConversations.filter(c => 
        (c.name || '').toLowerCase().includes(query)
      )
    },
    pagedConversations() {
      return this.filteredConversations.slice(0, this.visibleCount)
    }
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
    handleInternalScroll(e) {
        const { scrollTop, scrollHeight, clientHeight } = e.target
        // Load more when reaching near bottom
        if (scrollTop + clientHeight >= scrollHeight - 30) {
            if (this.visibleCount < this.filteredConversations.length) {
                this.visibleCount += 7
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
            
            if (senderId) {
                const msgId = m.id || m.Id || m.messageId || m.MessageId
                if (msgId && this.processedMessageIds.has(String(msgId))) return
                if (msgId) this.processedMessageIds.add(String(msgId))

                const conv = store.conversations.find(c => String(c.id) === String(convId))
                if (conv) {
                    conv.lastMessageAt = m.createdAt || m.CreatedAt || new Date().toISOString()
                    if (String(senderId) !== String(this.currentUserId)) {
                        conv.isUnread = true
                        if (typeof conv.unreadCount !== 'number') conv.unreadCount = 0
                        conv.unreadCount++
                    }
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
                this.currentUserId = decoded.userId || decoded.id || decoded.nameid || decoded.UserID || decoded.sub
            } catch (e) {
                console.error('Failed to decode token in Sidebar:', e)
            }
        }
    },
    async fetchConversations(loadMore = false) {
      if (this.convLoading) return
      this.convLoading = true
      try {
          await store.fetchConversations()
          // Since store.fetchConversations currently fetches all (or first 50),
          // we set hasMore to false to prevent the infinite scroll from firing repeatedly.
          this.convHasMore = false 
      } catch (err) {
          console.error('Sidebar fetch error:', err)
          this.convHasMore = false
      } finally {
          this.convLoading = false
      }
    },
    getAvatar(userId, avatarPath) {
        return getAvatar(userId, avatarPath)
    },
    handleOpenChat(item) {
        if (item.role === 'Conversation') {
            const latestMsgId = item.latestMessageId || null
            store.markAsRead(item.id, latestMsgId)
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
    },
    onGroupCreated(group) {
        // Conversation list is already refreshed by modal success handler calling store.fetchConversations()
        // We can automatically open the chat for the new group if we want
        this.handleOpenChat({
            id: group.id,
            name: group.title,
            img: '/assets/images/user/1.jpg',
            role: 'Conversation',
            isGroup: true
        })
    }
  }
}
</script>

<style>
/* Global-style override for the sidebar scrollbar (NOT scoped) */
/* Global-style override for the sidebar scrollbar (NOT scoped) */
/* Global-style override for the sidebar scrollbar (NOT scoped) */
#sidebar-scroll-container {
  height: calc(100vh - 60px) !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  padding-bottom: 100px !important;
  display: block !important;
  scrollbar-width: thin;
  scrollbar-color: #888 transparent;
}

/* Force scrollbar visibility and styling for Webkit */
#sidebar-scroll-container::-webkit-scrollbar {
  width: 6px !important;
  display: block !important;
}

#sidebar-scroll-container::-webkit-scrollbar-track {
  background: rgba(0,0,0,0.03) !important; /* Slight track for visibility */
}

#sidebar-scroll-container::-webkit-scrollbar-thumb {
  background: #6c757d !important; /* Darker grey thumb (bootstrap secondary) */
  border-radius: 10px !important;
}

#sidebar-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #495057 !important; /* Even darker on hover */
}

/* Internal Conversation List Scroll (limiting to 7 items) */
.conversation-list-scroll {
  max-width: 100%;
  overflow-x: hidden !important;
  scrollbar-width: thin;
  scrollbar-color: #6c757d transparent;
}

.conversation-list-scroll::-webkit-scrollbar {
  width: 4px;
}

.conversation-list-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.conversation-list-scroll::-webkit-scrollbar-thumb {
  background: #6c757d;
  border-radius: 10px;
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

.btn-circle-mini {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  max-width: 32px;
  max-height: 32px;
  flex-shrink: 0;
  padding: 0;
  border-radius: 50% !important;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
}

.shadow-primary {
  box-shadow: 0 4px 6px rgba(var(--bs-primary-rgb), 0.2);
}

/* Composite Avatar for Sidebar */
.composite-avatar-sidebar {
    position: relative;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    overflow: hidden;
    background: #eef1f6;
}

.composite-avatar-sidebar img {
    position: absolute;
    width: 30px;
    height: 30px;
    border: 2px solid white;
    border-radius: 50%;
    object-fit: cover;
}

.comp-sidebar-img-0 { top: 0; left: 0; z-index: 4; }
.comp-sidebar-img-1 { top: 0; right: 0; z-index: 3; }
.comp-sidebar-img-2 { bottom: 0; left: 0; z-index: 2; }
.comp-sidebar-img-3 { bottom: 0; right: 0; z-index: 1; }
</style>
