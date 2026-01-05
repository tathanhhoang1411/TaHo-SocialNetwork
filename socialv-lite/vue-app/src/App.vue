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
      v-for="chat in activeChats" 
      :key="chat.popupKey"
      :user="chat"
      :offset="chatBaseOffset + (activeChats.indexOf(chat) * 330)"
      :minimized="chat.minimized"
      @close="handleCloseChat(chat.popupKey)"
      @minimize="handleMinimizeChat(chat.popupKey)"
      @video-call="handleVideoCall"
    />
    <VideoCall ref="videoCallRef" />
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
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import FooterBar from './components/FooterBar.vue'
import signalRService from './services/signalR'

export default {
  name: 'App',
  components: { SidebarMenu, TopNavbar, RightSidebar, FooterBar, ChatPopup, VideoCall },
  setup() {
    const route = useRoute()
    const videoCallRef = ref(null)
    const authPaths = ['/login', '/signup', '/recover', '/lock', '/confirm-mail']
    const isAuth = computed(() => {
      return route.meta.layout === 'auth' || authPaths.includes(route.path)
    })
    
    // Connect on startup IF not in auth layout
    onMounted(() => {
      if (!isAuth.value) {
        signalRService.startConnection()
      }
    })

    onUnmounted(() => {
      signalRService.stopConnection()
    })

    // Re-connect when switching from auth layout to main dashboard
    watch(isAuth, (newVal) => {
      if (newVal === false) {
          console.log('[App] Auth layout exited, connecting SignalR...')
          signalRService.startConnection()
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
      // Unique key for the popup list (Role + ID)
      const popupKey = `${user.role}-${user.id}`
      
      // Find if already open
      const existing = activeChats.value.find(c => c.popupKey === popupKey)
      if (existing) {
        existing.minimized = false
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
        videoCallRef.value.startCall(user)
      }
    }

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
      handleVideoCall
    }
  }
}
</script>

<style>
</style>
