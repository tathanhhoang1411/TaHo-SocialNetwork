<template>
  <div :class="isAuth ? 'auth-layout' : 'wrapper'">
    <!-- Main layout components -->
    <template v-if="!isAuth">
      <SidebarMenu />
      <TopNavbar @open-chat="handleOpenChat" />
      <RightSidebar @open-chat="handleOpenChat" @sidebar-toggle="handleSidebarToggle" />
    </template>

    <!-- Unified Router View Container -->
    <div :id="!isAuth ? 'content-page' : ''" :class="!isAuth ? 'content-page' : ''">
      <router-view v-slot="{ Component }">
          <component :is="Component" />
      </router-view>
    </div>

    <!-- Global Floating Components -->
    <template v-if="!isAuth">
      <ChatPopup 
        v-for="(user, index) in activeChats" 
        :key="user.popupKey"
        :user="user"
        :offset="chatBaseOffset + (index * 320)"
        :minimized="user.minimized"
        @close="handleCloseChat(user.popupKey)"
        @minimize="handleMinimizeChat(user.popupKey)"
        @video-call="handleVideoCall"
        @voice-call="handleVoiceCall"
      />
      <VideoCall ref="videoCallRef" />
      <NotificationToast />
      <ConfirmationModal />
      <ImageLightbox />
    </template>
  </div>
</template>

<script>
import SidebarMenu from './components/SidebarMenu.vue'
import TopNavbar from './components/TopNavbar.vue'
import RightSidebar from './components/RightSidebar.vue'
import ChatPopup from './components/ChatPopup.vue'
import VideoCall from './components/VideoCall.vue'
import router from './router'
import { ref, computed, onMounted, onUnmounted, watch, provide, onErrorCaptured } from 'vue'
import { useRoute } from 'vue-router'

import signalRService from './services/signalR'
import { store } from './store'

import NotificationToast from './components/NotificationToast.vue'
import ConfirmationModal from './components/ConfirmationModal.vue'
import ImageLightbox from './components/ImageLightbox.vue'

export default {
  name: 'App',
  components: { SidebarMenu, TopNavbar, RightSidebar, ChatPopup, VideoCall, NotificationToast, ConfirmationModal, ImageLightbox },
  setup() {
    const route = useRoute()
    const videoCallRef = ref(null)
    const authPaths = ['/login', '/signup', '/recover', '/lock', '/confirm-mail']
    const isAuth = computed(() => {
      return route.meta.layout === 'auth' || authPaths.includes(route.path)
    })
    
    const currentUserProfile = ref(null)

    // Global Error Boundary for the whole app
    onErrorCaptured((err, instance, info) => {
      console.error('[Global Error Boundery Catch]:', err)
      console.error('At instance:', instance)
      console.error('Info:', info)
      // Prevent crash from breaking the entire app if possible
      return false 
    })
    
    // Connect on startup IF not in auth layout
    onMounted(async () => {
      // Initialize Theme
      if (store.theme === 'dark') {
          document.body.classList.add('dark-mode')
      } else {
          document.body.classList.remove('dark-mode')
      }
      
      if (!isAuth.value) {
        signalRService.startConnection()
        store.fetchConversations()

        // Global click listener for sidebar
        window.addEventListener('click', handleClickOutside)

        // Fetch current user profile to pass in calls
        try {
            const token = localStorage.getItem('token')
            if (token) {
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                const myId = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || 
                           decoded.nameid || decoded.sub || decoded.userId || decoded.id || decoded.UserID || decoded.Id;
                
                const { getUserProfile } = await import('./api/auth')
                const res = await getUserProfile(String(myId).startsWith('user') ? myId.replace('user', '') : myId)
                if (res?.success) currentUserProfile.value = res.data
            }
        } catch (e) { }
      }
    })

    onUnmounted(() => {
      signalRService.stopConnection()
      window.removeEventListener('click', handleClickOutside)
    })

    // Re-connect and fetch when switching from auth layout to main dashboard
    watch(isAuth, (newVal) => {
      if (newVal === false) {
          signalRService.startConnection()
          store.fetchConversations()
      } else {
          signalRService.stopConnection()
      }
    })
    
    // Sidebar Management
    const isSidebarClosed = ref(false)
    const handleSidebarToggle = (val) => {
      isSidebarClosed.value = val
      // Sync with body class for external script compatibility if needed
      if (val) {
          document.body.classList.add('sidebar-main')
      } else {
          document.body.classList.remove('sidebar-main')
      }
    }

    const handleClickOutside = (e) => {
        // Only care about mobile/overlay view where sidebar-main class is toggled on body
        if (!document.body.classList.contains('sidebar-main')) return

        const sidebar = document.querySelector('.iq-sidebar')
        const toggleBtn = document.querySelector('.wrapper-menu') || document.querySelector('.iq-menu-bt')
        
        if (sidebar && !sidebar.contains(e.target) && toggleBtn && !toggleBtn.contains(e.target)) {
            handleSidebarToggle(false)
            // Also toggle the hamburger icon if it has an 'open' class
            const wrapperMenu = document.querySelector('.wrapper-menu')
            if (wrapperMenu) wrapperMenu.classList.remove('open')
        }
    }

    // Chat Management
    const activeChats = ref([])
    const chatBaseOffset = computed(() => isSidebarClosed.value ? 80 : 340)

    const handleOpenChat = (user) => {
      // 1. Resolve Target Identity
      // Private chat => identifier is the other user's ID
      // Group chat => identifier is the Conversation ID
      let targetId = null
      if (user.isGroup) {
          targetId = (user.role === 'Conversation') ? user.id : user.conversationId
      } else {
          targetId = (user.role === 'Conversation') ? user.receiverId : user.id
      }
      
      if (!targetId) {
          console.warn('[App] Could not resolve targetId for chat:', user)
          return
      }

      // 2. Check Active Chats for existing window
      const existing = activeChats.value.find(c => {
         if (c.isGroup) {
             const cId = (c.role === 'Conversation') ? c.id : c.conversationId
             return String(cId) === String(targetId)
         } else {
             const crId = (c.role === 'Conversation') ? c.receiverId : c.id
             return String(crId) === String(targetId)
         }
      })

      if (existing) {
        existing.minimized = false
        return
      }
      
      // 3. Check Store for existing conversation history (for private chats only)
      if (!user.isGroup && user.role !== 'Conversation') {
          const existingConv = store.conversations.find(c => 
              !c.isGroup && String(c.receiverId) === String(targetId)
          )
          
          if (existingConv) {
              // Merge: preserve display info (name, img) from original user object if richer
              user = { 
                  ...existingConv,
                  name: user.name || existingConv.name,
                  img: user.img || existingConv.img
              }
          }
      }
      
      // Unique key for the popup list (Role + ID)
      const popupKey = `${user.role}-${user.id}`
      
      // Final explicit check
      if (activeChats.value.some(c => c.popupKey === popupKey)) {
          const chat = activeChats.value.find(c => c.popupKey === popupKey)
          if (chat) chat.minimized = false
          return
      }

      // Limit to 2 chats
      if (activeChats.value.length >= 2) {
        activeChats.value.shift()
      }
      
      activeChats.value.push({
        ...user,
        popupKey,
        minimized: false
      })
    }

    const handleCloseChat = (popupKey) => {
      activeChats.value = activeChats.value.filter(c => c.popupKey !== popupKey)
    }

    const handleMinimizeChat = (popupKey) => {
      const chat = activeChats.value.find(c => c.popupKey === popupKey)
      if (chat) chat.minimized = !chat.minimized
    }

    const handleVideoCall = (user) => {
      if (videoCallRef.value) {
        let targetId = (user.role === 'Conversation' || user.receiverId) ? user.receiverId : user.id
        // Strip 'user' prefix
        if (targetId && typeof targetId === 'string' && targetId.startsWith('user')) targetId = targetId.replace('user', '')
        
        // Identify caller (us)
        const me = currentUserProfile.value || { firstName: 'Người', lastName: 'dùng' }
        const myFullName = `${me.firstName || me.FirstName || ''} ${me.lastName || me.LastName || ''}`.trim() || me.username || 'Người dùng'
        const myAvatar = me.avatar || me.Avatar || ''

        // Smart Hack: Pass CALLER identity in type field since server doesn't broadcast it
        const smartType = `video##${myFullName}##${myAvatar}`
        
        // Ensure avatar is included in user object
        const userWithAvatar = { ...user, id: targetId, name: user.name || user.username || 'Người dùng', avatar: user.avatar || user.Avatar || user.img };
        console.log('[App] Calling with userWithAvatar:', { id: userWithAvatar.id, name: userWithAvatar.name, avatar: userWithAvatar.avatar });
        
        videoCallRef.value.startCall(userWithAvatar, smartType)
      }
    }

    const handleVoiceCall = (user) => {
      if (videoCallRef.value) {
        let targetId = (user.role === 'Conversation' || user.receiverId) ? user.receiverId : user.id
        // Strip 'user' prefix
        if (targetId && typeof targetId === 'string' && targetId.startsWith('user')) targetId = targetId.replace('user', '')

        // Identify caller (us)
        const me = currentUserProfile.value || { firstName: 'Người', lastName: 'dùng' }
        const myFullName = `${me.firstName || me.FirstName || ''} ${me.lastName || me.LastName || ''}`.trim() || me.username || 'Người dùng'
        const myAvatar = me.avatar || me.Avatar || ''

        // Smart Hack: Pass CALLER identity in type field
        const smartType = `voice##${myFullName}##${myAvatar}`
        
        // Ensure avatar is included in user object
        const userWithAvatar = { ...user, id: targetId, name: user.name || user.username || 'Người dùng', avatar: user.avatar || user.Avatar || user.img };
        
        videoCallRef.value.startCall(userWithAvatar, smartType)
      }
    }

    // Provide openChat to child components (like Profile page)
    provide('openChat', handleOpenChat)

    return { 
      router, 
      isAuth, 
      activeChats, 
      chatBaseOffset,
      isSidebarClosed,
      videoCallRef,
      handleSidebarToggle,
      handleOpenChat, 
      handleCloseChat, 
      handleMinimizeChat,
      handleVideoCall,
      handleVoiceCall
    }
  }
}
</script>

<style>
/* Global Presence Indicators */
.iq-profile-avatar.status-online:before {
    content: '';
    position: absolute;
    width: 12px;
    height: 12px;
    background: #2dcdb2;
    border: 2px solid var(--bs-card-bg, #ffffff);
    border-radius: 50%;
    bottom: -1px;
    right: -1px;
    z-index: 1;
    animation: pulse-green 2s infinite;
}

@keyframes pulse-green {
	0% { box-shadow: 0 0 0 0 rgba(45, 205, 178, 0.7); }
	70% { box-shadow: 0 0 0 6px rgba(45, 205, 178, 0); }
	100% { box-shadow: 0 0 0 0 rgba(45, 205, 178, 0); }
}

.iq-profile-avatar.status-offline:before {
    content: '';
    position: absolute;
    width: 12px;
    height: 12px;
    background: #eef1f6;
    border: 2px solid #8e98a3;
    border-radius: 50%;
    bottom: -1px;
    right: -1px;
    z-index: 1;
}

/* Dark mode specific overrides */
body.dark-mode .iq-profile-avatar.status-online:before {
    border-color: #1a1d20; /* Dark sidebar/card bg */
}

body.dark-mode .iq-profile-avatar.status-offline:before {
    background: #1a1d20; /* Hollow center matching dark bg */
    border-color: #6c757d; /* Subtle dark gray border */
}

/* Global Dark Mode Background Softening */
body.dark-mode {
    background-color: #151820 !important; /* Softer, less pitch-black background */
    color: #e2e8f0;
}

/* Better UI/UX separation for Cards (Posts) in Dark Mode */
body.dark-mode .card {
    background-color: #1e222d !important; /* Elevated, elegant dark slate color */
    border: 1px solid rgba(255, 255, 255, 0.04) !important; /* Very subtle border */
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35) !important; /* Elegant, soft shadow for depth */
    margin-bottom: 1.5rem; /* Ensure consistent spacing between cards */
}

/* Specifically for Feed items to ensure clear boundaries */
body.dark-mode .user-post-data,
body.dark-mode .comment-area {
    border-color: rgba(255, 255, 255, 0.05) !important;
}
</style>
