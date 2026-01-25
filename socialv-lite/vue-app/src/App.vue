<template>
  <div v-if="!isAuth" class="wrapper">
    <SidebarMenu />
    <TopNavbar @open-chat="handleOpenChat" />
    <RightSidebar @open-chat="handleOpenChat" @sidebar-toggle="handleSidebarToggle" />
    <div id="content-page" class="content-page">
      <router-view />
    </div>
    <FooterBar />

    <!-- Friend Chat Popups -->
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
  </div>
  <div v-else>
    <router-view />
  </div>
</template>

<script>
import SidebarMenu from './components/SidebarMenu.vue'
import TopNavbar from './components/TopNavbar.vue'
import RightSidebar from './components/RightSidebar.vue'
import ChatPopup from './components/ChatPopup.vue'
import VideoCall from './components/VideoCall.vue'
import router from './router'
import { ref, computed, onMounted, onUnmounted, watch, provide } from 'vue'
import { useRoute } from 'vue-router'
import FooterBar from './components/FooterBar.vue'
import signalRService from './services/signalR'
import { store } from './store'

import NotificationToast from './components/NotificationToast.vue'
import ConfirmationModal from './components/ConfirmationModal.vue'
import ImageLightbox from './components/ImageLightbox.vue'

export default {
  name: 'App',
  components: { SidebarMenu, TopNavbar, RightSidebar, FooterBar, ChatPopup, VideoCall, NotificationToast, ConfirmationModal, ImageLightbox },
  setup() {
    const route = useRoute()
    const videoCallRef = ref(null)
    const authPaths = ['/login', '/signup', '/recover', '/lock', '/confirm-mail']
    const isAuth = computed(() => {
      return route.meta.layout === 'auth' || authPaths.includes(route.path)
    })
    
    const currentUserProfile = ref(null)
    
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
    }

    // Chat Management
    const activeChats = ref([])
    const chatBaseOffset = computed(() => isSidebarClosed.value ? 80 : 340)

    const handleOpenChat = (user) => {
      // 1. Resolve Target User ID
      // If user passed is a Conversation, target is receiverId (unless group)
      // If user passed is a Friend/User, target is id
      let targetUserId = null
      if (user.role === 'Conversation') {
          targetUserId = user.receiverId
      } else {
          targetUserId = user.id
      }
      
      // 2. Check Active Chats for existing window (ignoring role differences)
      // Match if current chat ID matches target OR current chat receiverId matches target
      const existing = activeChats.value.find(c => {
         const cTarget = (c.role === 'Conversation') ? c.receiverId : c.id
         return String(cTarget) === String(targetUserId)
      })

      if (existing) {
        existing.minimized = false
        return
      }
      
      // 3. Check Store for existing conversation history
      // If we are opening a 'Friend' chat, check if we already have a 'Conversation' with them
      if (user.role !== 'Conversation' && targetUserId) {
          const existingConv = store.conversations.find(c => 
              !c.isGroup && String(c.receiverId) === String(targetUserId)
          )
          
          if (existingConv) {
              // Switch to the existing conversation object
              user = { ...existingConv }
          }
      }
      
      // Unique key for the popup list (Role + ID)
      // Note: If we switched to conv above, key will use new role/id
      const popupKey = `${user.role}-${user.id}`
      
      // Final explicit check just in case
      const alreadyOpen = activeChats.value.find(c => c.popupKey === popupKey)
      if (alreadyOpen) {
          alreadyOpen.minimized = false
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
</style>
