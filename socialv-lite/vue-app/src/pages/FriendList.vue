<template>
  <div class="container py-4">
    <div class="row" v-if="strangers.length > 0">
      <div class="col-md-6 col-lg-4 mb-4" v-for="user in strangers" :key="user.userId">
        <div class="card h-100 shadow-sm border-0 iq-card">
          <div class="card-body text-center p-4">
            <div class="mb-3">
              <img :src="getAvatarUrl(user.userId, user.avatar)" 
                   alt="user" 
                   class="avatar-130 rounded-circle shadow-sm border cursor-pointer hover-zoom"
                   @click="goToUserProfile(user.userId)">
            </div>
            <h5 class="mb-1 text-primary cursor-pointer" @click="goToUserProfile(user.userId)">
              {{ (user.firstName || user.lastName) ? (user.firstName + ' ' + (user.lastName || '')).trim() : user.username }}
            </h5>
            
            <div class="mutual-friends-info mb-3" style="min-height: 50px;">
              <p class="text-muted small mb-1" v-if="user.mutualCount > 0">
                <i class="ri-group-line me-1"></i>
                {{ user.mutualCount }} mutual friend{{ user.mutualCount > 1 ? 's' : '' }}
              </p>
              <p class="text-muted small mb-1" v-else>
                No mutual friends
              </p>
              
              <div v-if="user.topMutualFriends && user.topMutualFriends.length > 0" class="d-flex justify-content-center align-items-center mt-1">
                <div class="top-mutual-avatars d-flex me-2">
                  <img v-for="(mutual, idx) in user.topMutualFriends" 
                       :key="idx"
                       :src="getAvatarUrl(mutual.userId || mutual.id, mutual.avatar)" 
                       class="avatar-25 rounded-circle border border-white" 
                       :style="{ marginLeft: idx > 0 ? '-10px' : '0', zIndex: 10 - idx }"
                       :title="mutual.username">
                </div>
                <span class="small text-truncate" style="max-width: 120px;">
                  {{ user.topMutualFriends.map(m => (m.firstName || m.lastName) ? (m.firstName + ' ' + (m.lastName || '')).trim() : (m.username || m.displayName)).join(', ') }}
                </span>
              </div>
            </div>

            <div class="d-flex justify-content-center gap-2 mt-auto">
              <button class="btn btn-primary btn-sm px-4" 
                      @click="handleAddFriend(user)"
                      :disabled="user.loadingStatus">
                <i class="ri-user-add-line me-1"></i> Add Friend
              </button>
              <button class="btn btn-soft-primary btn-sm px-4" 
                      @click="handleMessage(user)">
                <i class="ri-chat-1-line me-1"></i> Message
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Sentinel / State -->
    <div class="text-center p-4" v-if="loading">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>
    <div v-if="!loading && strangers.length === 0" class="text-center p-5">
      <i class="ri-user-search-line display-1 text-muted"></i>
      <h4 class="mt-3">No suggestions found</h4>
      <p class="text-muted">Check back later for more connections!</p>
    </div>
  </div>
</template>

<script>
import { getStrangers } from '../api/auth'
import { sendFriendRequest } from '../api/friend'
import { getAvatar } from '../utils/avatar'
import { inject } from 'vue'
import { store } from '../store'

export default {
  name: 'FriendList',
  setup() {
    const openChat = inject('openChat')
    return { openChat }
  },
  data() {
    return {
      strangers: [],
      skip: 0,
      take: 12,
      loading: false,
      hasMore: true
    }
  },
  mounted() {
    this.fetchStrangers()
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    async fetchStrangers() {
      if (this.loading || !this.hasMore) return
      
      this.loading = true
      try {
        const response = await getStrangers(this.skip, this.take)
        // Adjust for potential nested data structure
        const newData = response.data || response || []
        
        if (newData.length < this.take) {
          this.hasMore = false
        }
        
        // Add loading state per user for buttons
        const mappedData = newData.map(u => ({ ...u, loadingStatus: false }))
        this.strangers = [...this.strangers, ...mappedData]
        this.skip += this.take
      } catch (err) {
        this.hasMore = false
      } finally {
        this.loading = false
      }
    },
    handleScroll() {
      const scrollHeight = document.documentElement.scrollHeight
      const scrollTop = document.documentElement.scrollTop
      const clientHeight = document.documentElement.clientHeight
      
      // Trigger when 200px from bottom
      if (scrollTop + clientHeight >= scrollHeight - 200) {
        this.fetchStrangers()
      }
    },
    getAvatarUrl(userId, avatarPath) {
      return getAvatar(userId, avatarPath)
    },
    async handleAddFriend(user) {
      user.loadingStatus = true
      try {
        await sendFriendRequest(user.userId)
        // Filter out the user after request sent to keep suggestions fresh
        this.strangers = this.strangers.filter(u => u.userId !== user.userId)
      } catch (err) {
        store.addNotification('Failed to send request. Maybe already sent?', 'warning')
      } finally {
        user.loadingStatus = false
      }
    },
    handleMessage(user) {
      if (this.openChat) {
        this.openChat({
          id: user.userId,
          name: user.username,
          img: this.getAvatarUrl(user.userId, user.avatar),
          role: 'Friend',
          statusClass: 'status-online'
        })
      }
    },
    goToUserProfile(targetId) {
      if (!targetId) return
      
      // Get current user ID from token to handle "My Profile" case
      let currentUserId = null
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const base64Url = token.split('.')[1]
          const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
          currentUserId = decoded.id || decoded.nameid || decoded.UserID || decoded.sub || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
        } catch (e) { }
      }

      if (currentUserId && String(targetId) === String(currentUserId)) {
        this.$router.push('/profile')
      } else {
        this.$router.push('/search-result/' + targetId)
      }
    }
  }
}
</script>

<style scoped>
.avatar-25 {
  width: 25px;
  height: 25px;
  object-fit: cover;
}

.top-mutual-avatars img {
  border-width: 2px !important;
}

.iq-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.iq-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
}

.hover-zoom {
  transition: transform 0.3s ease;
}

.hover-zoom:hover {
  transform: scale(1.05);
}

.cursor-pointer {
  cursor: pointer;
}
</style>
