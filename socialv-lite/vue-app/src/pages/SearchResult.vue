<template>
  <div class="container py-4">
    <div class="row">
      <div class="col-lg-12">
        <div class="card">
          <div class="card-body profile-page p-0">
            <!-- Loading State -->
             <div v-if="loading" class="text-center p-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>

             <!-- Error/Not Found State -->
            <div v-else-if="error || !user" class="text-center p-5">
              <div class="text-danger mb-3">
                <i class="ri-error-warning-line" style="font-size: 4rem;"></i>
              </div>
              <h3>User Not Found</h3>
              <p class="text-secondary">Could not find any user with ID: <strong>{{ $route.params.id }}</strong></p>
            </div>

            <!-- Profile Header -->
            <div v-else class="profile-header">
              <div class="position-relative">
                <img src="/assets/images/page-img/profile-bg1.jpg" alt="profile-bg" class="rounded img-fluid">
              </div>
              <div class="user-detail text-center mb-3">
                <div class="profile-img">
                  <img :src="getAvatarUrl(user.userId || user.id, user.avatar)" 
                       alt="profile-img" 
                       class="avatar-profile-large cursor-zoom-in" 
                       @click="zoomAvatar" />
                </div>
                <div class="profile-detail">
                  <h3 class="">{{ (user.firstName || user.lastName) ? (user.firstName + ' ' + (user.lastName || '')).trim() : user.username }}</h3>
                </div>
              </div>
              <div class="profile-info p-3 d-flex align-items-center justify-content-between position-relative">
                <div class="social-links">
                  <div class="mt-2 text-center" style="min-width: 200px;">
                      <!-- Action Buttons -->
                      <button v-if="friendStatus === 'none'" 
                              class="btn btn-primary" 
                              @click="handleFriendAction('add')"
                              :disabled="statusLoading">
                          <i class="ri-user-add-line me-1"></i> Add Friend
                      </button>

                      <button v-else-if="friendStatus === 'sent'" 
                              class="btn btn-warning text-white" 
                              @click="handleFriendAction('cancel')"
                              :disabled="statusLoading">
                          <i class="ri-user-unfollow-line me-1"></i> Cancel Request
                      </button>

                        <div v-else-if="friendStatus === 'received'">
                            <button class="btn btn-primary me-2" 
                                    @click="handleFriendAction('accept')"
                                    :disabled="statusLoading">
                                Accept
                            </button>
                            <button class="btn btn-danger" 
                                    @click="handleFriendAction('reject')"
                                    :disabled="statusLoading">
                                Reject
                            </button>
                        </div>

                      <div v-else-if="friendStatus === 'friends'" class="dropdown d-inline-block">
                          <button class="btn btn-success dropdown-toggle" type="button" data-bs-toggle="dropdown">
                              <i class="ri-check-line me-1"></i> Friends
                          </button>
                          <ul class="dropdown-menu">
                              <li><a class="dropdown-item text-danger" href="javascript:void(0)" @click="handleFriendAction('unfriend')">Unfriend</a></li>
                          </ul>
                      </div>
                      
                      <!-- Message Button -->
                      <button class="btn btn-primary ms-2" @click="handleMessage">
                          <i class="ri-chat-1-line me-1"></i> Message
                      </button>
                  </div>
                </div>
                <div class="social-info">
                  <ul class="social-data-block d-flex align-items-center justify-content-between list-inline p-0 m-0">
                    <li class="text-center ps-3"><h6>Posts</h6><p class="mb-0">0</p></li>
                    <li class="text-center ps-3"><h6>Followers</h6><p class="mb-0">0</p></li>
                    <li class="text-center ps-3"><h6>Friend Count</h6><p class="mb-0">{{ user.friendCount }}</p></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- About Section (Below Header) -->
        <div class="card mt-3" v-if="user && !loading">
            <div class="card-header d-flex justify-content-between">
                <div class="header-title">
                    <h4 class="card-title">About User</h4>
                </div>
            </div>
            <div class="card-body">
                <div class="user-bio mb-3">
                    <p>{{ user.bio || 'No bio available' }}</p>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <h6 class="mb-1">Username:</h6>
                        <p>@{{ user.username }}</p>
                    </div>
                    <div class="col-md-6 mb-3">
                        <h6 class="mb-1">Address:</h6>
                        <p>{{ user.address || 'Not specified' }}</p>
                    </div>
                    <div class="col-md-6 mb-3">
                        <h6 class="mb-1">Phone:</h6>
                        <p>{{ user.phone ? user.phone.trim() : 'Not specified' }}</p>
                    </div>
                    <div class="col-md-6 mb-3">
                        <h6 class="mb-1">Birth Date:</h6>
                        <p>{{ formatDate(user.birthDate) }}</p>
                    </div>
                    <div class="col-md-6 mb-3">
                        <h6 class="mb-1">Gender:</h6>
                        <p>{{ getGender(user.gender) }}</p>
                    </div>
                    <div class="col-md-6 mb-3">
                        <h6 class="mb-1">Country Code:</h6>
                        <p>{{ user.countryCode }}</p>
                    </div>
                    <div class="col-md-6 mb-3">
                        <h6 class="mb-1"><i class="ri-heart-line text-danger me-1"></i> Marital Status:</h6>
                        <p>{{ getMaritalStatus(user.material) }}</p>
                    </div>
                 </div>
            </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getUserProfile } from '../api/auth'
import { sendFriendRequest, setFriendStatus, unfriendUser, cancelSendFriend, getFriendList, getIncomingFriendList } from '../api/friend'
import { getAvatar } from '../utils/avatar'
import { inject } from 'vue'
import { store } from '../store'

export default {
  name: 'SearchResult',
  setup() {
      const openChat = inject('openChat')
      return { openChat }
  },
  data() {
    return {
      loading: false,
      error: null,
      user: null,
      friendStatus: 'none', // none, sent, received, friends
      currentUserId: null,
      statusLoading: false
    }
  },
  watch: {
    '$route.params.id': {
      immediate: true,
      handler(newId) {
        if (newId) this.fetchUser(newId)
      }
    }
  },
  methods: {
    async fetchUser(id) {
      if (this.loading) return
      
      // Check if searching for self
      const token = localStorage.getItem('token')
      if (token) {
          try {
              const base64Url = token.split('.')[1]
              const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
              const currentId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId
              if (String(currentId) === String(id)) {
                  this.$router.push('/profile')
                  return
              }
              this.currentUserId = currentId
          } catch(e){}
      }

      if (this.user && String(this.user.userId || this.user.id) === String(id)) return

      this.loading = true
      this.statusLoading = true
      this.error = null
      this.user = null
      this.friendStatus = 'none'
      
      try {
        // Use allSettled so one failing API doesn't crash the whole page
        const [profileSettled, friendsSettled, sentSettled, receivedSettled] = await Promise.allSettled([
          getUserProfile(id),
          getFriendList(0, 100, 2),
          getFriendList(0, 100, 1),
          getIncomingFriendList(0, 100)
        ])
        
        // 1. Handle Profile Data (Critical)
        if (profileSettled.status === 'fulfilled') {
          const profileRes = profileSettled.value
          const profileData = profileRes.data || profileRes
          if (profileData && (profileData.userId || profileData.id || profileData.UserID || profileData.Id)) {
            this.user = profileData
          } else {
            this.error = 'User not found in data'
            return
          }
        } else {
          this.error = 'User not found'
          return
        }

        // 2. Handle Friend Status (Non-critical, fallback to 'none' if failed)
        const friendsRes = friendsSettled.status === 'fulfilled' ? friendsSettled.value : []
        const sentRes = sentSettled.status === 'fulfilled' ? sentSettled.value : []
        const receivedRes = receivedSettled.status === 'fulfilled' ? receivedSettled.value : []

        const friends = Array.isArray(friendsRes) ? friendsRes : (friendsRes?.data || [])
        const sentRequests = Array.isArray(sentRes) ? sentRes : (sentRes?.data || [])
        const receivedRequests = Array.isArray(receivedRes) ? receivedRes : (receivedRes?.data || [])

        // Logic check
        if (friends.some(f => {
            const sid = f.senderId || f.SenderId
            const rid = f.receiverId || f.ReceiverId
            return String(sid) === String(id) || String(rid) === String(id)
        })) {
            this.friendStatus = 'friends'
        } else {
            const isSent = sentRequests.some(f => (f.receiverId || f.ReceiverId || f.userId) == id)
            if (isSent) {
                this.friendStatus = 'sent'
            } else {
                const isReceived = receivedRequests.some(f => (f.senderId || f.SenderId || f.userId) == id)
                if (isReceived) {
                    this.friendStatus = 'received'
                } else {
                    this.friendStatus = 'none'
                }
            }
        }
      } catch (err) {
        this.error = 'Failed to fetch data'
      } finally {
        this.loading = false
        this.statusLoading = false
      }
    },
    async handleFriendAction(action) {
        if (!this.user) return
        this.statusLoading = true
        try {
            // Robustly identify Target ID
            const id = this.user.userId || this.user.id || this.user.UserID || this.user.Id || this.$route.params.id
            if (action === 'add') {
                await sendFriendRequest(id)
                this.friendStatus = 'sent'
            } else if (action === 'cancel' || action === 'reject' || action === 'unfriend') {
                if (action === 'unfriend') {
                    const confirmed = await store.showConfirm('Are you sure you want to unfriend this user?', 'Unfriend')
                    if (!confirmed) {
                        this.statusLoading = false
                        return
                    }
                    await unfriendUser(id)
                } else {
                     await setFriendStatus(id, 0)
                 }
                 this.friendStatus = 'none'
            } else if (action === 'accept') {
                await setFriendStatus(id, 2)
                this.friendStatus = 'friends'
            }
        } catch (err) {
            store.addNotification('Failed to perform action. Please try again.', 'error')
        } finally {
            this.statusLoading = false
        }
    },
    formatDate(dateString) {
      if (!dateString) return 'Not specified'
      return new Date(dateString).toLocaleDateString()
    },
    getGender(genderCode) {
        switch(genderCode) {
            case 1: return 'Male';
            case 2: return 'Female';
            default: return 'Other/Unspecified';
        }
    },
    handleMessage() {
        if (this.user) {
            this.openChat({
                id: this.user.userId || this.user.id || this.user.UserID || this.user.Id,
                name: (this.user.firstName || this.user.lastName) ? (this.user.firstName + ' ' + (this.user.lastName || '')).trim() : this.user.username,
                img: getAvatar(this.user.userId || this.user.id, this.user.avatar),
                role: 'Friend',
                statusClass: 'status-online'
            })
        }
    },
    getAvatarUrl(userId, avatarPath) {
        return getAvatar(userId, avatarPath)
    },
    getMaritalStatus(code) {
        const status = Number(code)
        switch(status) {
            case 1: return 'Single';
            case 2: return 'Married';
            default: return 'Not specified';
        }
    },
    zoomAvatar() {
        if (this.user) {
            const url = this.getAvatarUrl(this.user.userId || this.user.id, this.user.avatar)
            store.showLightbox(url)
        }
    }
  }
}
</script>

<style scoped>
.cursor-zoom-in {
    cursor: zoom-in;
    transition: transform 0.3s ease, filter 0.3s ease;
}
.cursor-zoom-in:hover {
    transform: scale(1.02);
    filter: brightness(1.05);
}
</style>
