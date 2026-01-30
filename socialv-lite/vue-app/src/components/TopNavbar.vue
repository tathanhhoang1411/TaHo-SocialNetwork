<template>
  <div class="iq-top-navbar">
    <div class="iq-navbar-custom">
      <nav class="navbar navbar-expand-lg navbar-light p-0">
        <div class="iq-navbar-logo d-flex justify-content-between">
          <a href="#">
            <img src="/assets/images/logo-taho.png" class="img-fluid" alt="TaHo" style="max-height: 40px; width: auto;">
            <span style="color: #0ea5e9; font-weight: 700; font-size: 24px; margin-left: 8px;">TaHo</span>
          </a>
          <div class="iq-menu-bt align-self-center">
            <div class="wrapper-menu">
              <div class="main-circle"><i class="ri-menu-line"></i></div>
            </div>
          </div>
        </div>
        <div class="iq-search-bar device-search d-none d-lg-block">
          <form action="#" class="searchbox" @submit.prevent="handleSearch">
            <a class="search-link" href="#" @click.prevent="handleSearch"><i class="ri-search-line"></i></a>
            <input type="text" class="text search-input" placeholder="Search ID User" 
                   v-model="searchQuery">
          </form>
        </div>
        <div class="iq-navbar-icons" id="navbarSupportedContent">
          <ul class="navbar-nav  ms-auto navbar-list">
            <li>
              <a href="javascript:void(0);" class="d-flex align-items-center" @click="handleHomeClick">
                <i class="ri-home-line"></i>
              </a>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="dropdown-toggle" id="group-drop" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"><i class="ri-group-line"></i></a>
              <div class="sub-drop sub-drop-large dropdown-menu" aria-labelledby="group-drop">
                <div class="card m-0" style="box-shadow: 0 5px 15px rgba(0,0,0,0.15); border: none;">
                  <div class="card-header d-flex justify-content-between p-0 align-items-stretch">
                    <div class="header-title p-3 cursor-pointer text-center d-flex align-items-center justify-content-center flex-column" 
                         :class="activeTab === 'request' ? 'text-primary fw-bold' : 'text-secondary'"
                         @click.stop="activeTab = 'request'"
                         style="flex: 1; border-right: 1px solid rgba(0,0,0,0.05); border-bottom: 2px solid; border-bottom-color: activeTab === 'request' ? '#0ea5e9' : 'transparent'; transition: all 0.3s ease;">
                      <h5 class="mb-0 fw-bold" :class="activeTab === 'request' ? 'text-primary' : 'text-secondary'">Requests</h5>
                      <small class="badge mt-1" :class="activeTab === 'request' ? 'bg-soft-primary text-primary' : 'bg-soft-secondary text-secondary'">{{ totalRequests }}</small>
                    </div>
                    <div class="header-title p-3 cursor-pointer text-center d-flex align-items-center justify-content-center flex-column"
                         :class="activeTab === 'friend' ? 'text-primary fw-bold' : 'text-secondary'"
                         @click.stop="activeTab = 'friend'"
                         style="flex: 1; border-right: 1px solid rgba(0,0,0,0.05); border-bottom: 2px solid; border-bottom-color: activeTab === 'friend' ? '#0ea5e9' : 'transparent'; transition: all 0.3s ease;">
                      <h5 class="mb-0 fw-bold" :class="activeTab === 'friend' ? 'text-primary' : 'text-secondary'">Friends</h5>
                      <small class="badge mt-1" :class="activeTab === 'friend' ? 'bg-soft-primary text-primary' : 'bg-soft-secondary text-secondary'">{{ totalFriends }}</small>
                    </div>
                    <div class="header-title p-3 cursor-pointer text-center d-flex align-items-center justify-content-center flex-column"
                         :class="activeTab === 'sent' ? 'text-primary fw-bold' : 'text-secondary'"
                         @click.stop="activeTab = 'sent'"
                         style="flex: 1; border-bottom: 2px solid; border-bottom-color: activeTab === 'sent' ? '#0ea5e9' : 'transparent'; transition: all 0.3s ease;">
                      <h5 class="mb-0 fw-bold" :class="activeTab === 'sent' ? 'text-primary' : 'text-secondary'">Sent</h5>
                      <small class="badge mt-1" :class="activeTab === 'sent' ? 'bg-soft-primary text-primary' : 'bg-soft-secondary text-secondary'">{{ totalSent }}</small>
                    </div>
                  </div>
                  <div class="card-body p-0">
                    <!-- Tab 1: Friend Requests -->
                    <div v-if="activeTab === 'request'" id="request-list-scroll" class="p-0 w-100" style="max-height: 300px; overflow-y: auto;" @scroll="handleScroll($event, 'request')">
                        <div class="iq-friend-request" v-for="req in displayFriendRequests" :key="req.senderId">
                          <div class="iq-sub-card iq-sub-card-big d-flex align-items-center justify-content-between">
                            <div class="d-flex align-items-center cursor-pointer" @click="goToUserProfile(req.senderId)">
                              <img class="avatar-40 rounded" :src="req.senderAvatar || '/assets/images/user/11.png'" alt="">
                              <div class="ms-3">
                                <h6 class="mb-0 ">{{ req.senderName || ('User ' + req.senderId) }}</h6>
                                <p class="mb-0">{{ req.requestedAt ? new Date(req.requestedAt).toLocaleDateString() : '' }}</p>
                              </div>
                            </div>
                            <div class="d-flex align-items-center">
                              <a href="javascript:void(0);" @click.stop="handleFriendAction(req, 2)" class="me-3 btn btn-primary rounded">Confirm</a>
                              <a href="javascript:void(0);" @click.stop="handleFriendAction(req, 0)" class="me-3 btn btn-secondary rounded">Delete</a>
                            </div>
                          </div>
                        </div>
                        <div v-if="realFriendRequests.length === 0 && !reqLoading" class="text-center p-3">
                            <span class="text-secondary">No pending requests</span>
                        </div>
                        <div v-if="reqLoading" class="text-center p-2">
                            <div class="spinner-border text-primary spinner-border-sm rounded-circle" role="status">
                                <span class="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    </div>

                    <!-- Tab 2: Friends List -->
                    <div v-else-if="activeTab === 'friend'" id="friend-list-scroll" class="p-0 w-100" style="max-height: 300px; overflow-y: auto;" @scroll="handleScroll($event, 'friend')">
                         <div v-for="friend in friends" :key="friend.id" 
                              class="iq-sub-card d-flex align-items-center justify-content-between cursor-pointer"
                              @click="openFriendChat(friend)">
                            <div class="d-flex align-items-center cursor-pointer" @click.stop="goToUserProfile(friend.id)">
                                <div class="position-relative">
                                    <img class="avatar-40 rounded" :src="friend.img" alt="">
                                    <span class="status-online" style="position:absolute; bottom:0; right:0; width:10px; height:10px; background:#198754; border-radius:50%; border:2px solid #fff;"></span>
                                </div>
                                <div class="ms-3">
                                    <h6 class="mb-0 ">{{ friend.name }}</h6>
                                </div>
                            </div>
                            <button class="btn btn-sm btn-soft-danger rounded-pill" @click.stop="handleUnfriend(friend)">Unfriend</button>
                         </div>
                         <div v-if="friends.length === 0 && !friendLoading" class="text-center p-3 text-secondary">
                             No friends found.
                         </div>
                         <div v-if="friendLoading" class="text-center p-2">
                            <div class="spinner-border text-primary spinner-border-sm rounded-circle" role="status">
                                <span class="visually-hidden">Loading...</span>
                            </div>
                         </div>
                    </div>

                    <!-- Tab 3: Sent Requests -->
                    <div v-else-if="activeTab === 'sent'" id="sent-list-scroll" class="p-0 w-100" style="max-height: 300px; overflow-y: auto;" @scroll="handleScroll($event, 'sent')">
                         <div v-for="req in sentRequests" :key="req.targetId" 
                              class="iq-sub-card d-flex align-items-center justify-content-between">
                            <div class="d-flex align-items-center cursor-pointer" @click="goToUserProfile(req.targetId)">
                                <div class="">
                                    <img class="avatar-40 rounded" :src="req.targetAvatar || '/assets/images/user/11.png'" alt="">
                                </div>
                                <div class="ms-3">
                                    <h6 class="mb-0 ">{{ req.targetName }}</h6>
                                    <small class="text-secondary">Sent Request</small>
                                </div>
                            </div>
                            <button class="btn btn-sm btn-soft-danger rounded-pill" @click.stop="cancelSentRequest(req)">Cancel</button>
                         </div>
                         <div v-if="sentRequests.length === 0 && !sentLoading" class="text-center p-3 text-secondary">
                             No sent requests.
                         </div>
                         <div v-if="sentLoading" class="text-center p-2">
                            <div class="spinner-border text-primary spinner-border-sm rounded-circle" role="status">
                                <span class="visually-hidden">Loading...</span>
                            </div>
                         </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="search-toggle   dropdown-toggle" id="notification-drop" data-bs-toggle="dropdown">
                <i class="ri-notification-4-line"></i>
              </a>
              <div class="sub-drop dropdown-menu" aria-labelledby="notification-drop">
                <div class="card shadow-none m-0">
                  <div class="card-header d-flex justify-content-between border-bottom py-3">
                    <div class="header-title">
                      <h5 class="mb-0 text-primary fw-bold">All Notifications</h5>
                    </div>
                    <small class="badge bg-soft-primary text-primary">{{ notifications.length }}</small>
                  </div>
                  <div class="card-body p-0">
                    <a v-for="n in notifications" href="#" class="iq-sub-card" :key="n.title">
                      <div class="d-flex align-items-center">
                        <div class="">
                          <img class="avatar-40 rounded" :src="n.img" alt="">
                        </div>
                        <div class="ms-3 w-100">
                          <h6 class="mb-0 ">{{ n.title }}</h6>
                          <div class="d-flex justify-content-between align-items-center">
                            <p class="mb-0">{{ n.label }}</p>
                            <small class="float-end font-size-12">{{ n.time }}</small>
                          </div>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="dropdown-toggle position-relative" id="mail-drop" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                <i class="ri-mail-line"></i>
                <span v-if="unreadCount > 0" class="count-mail">{{ unreadCount }}</span>
              </a>
              <div class="sub-drop dropdown-menu" aria-labelledby="mail-drop">
                <div class="card shadow-none m-0">
                  <div class="card-header d-flex justify-content-between align-items-center py-2 px-3 border-bottom">
                    <div class="header-title">
                      <h5 class="mb-0 text-primary fw-bold">Unread Messages</h5>
                    </div>
                    <div class="orange-square-badge d-flex align-items-center justify-content-center text-white fw-bold">
                        {{ unreadCount }}
                    </div>
                  </div>
                  <div class="card-body p-0 ">
                    <a v-for="m in topUnreadMessages" href="javascript:void(0);" @click="openChat(m)" class="iq-sub-card" :key="m.id">
                      <div class="d-flex align-items-center">
                        <div class="">
                          <img class="avatar-40 rounded" :src="m.img" alt="">
                        </div>
                        <div class="ms-3 w-100">
                          <h6 class="mb-0 font-weight-bold text-dark">{{ m.name }}</h6>
                          <div class="d-flex justify-content-between align-items-center mt-1">
                            <small class="text-secondary font-size-12">New message</small>
                            <span v-if="m.unreadCount > 0" class="orange-circle-badge d-flex align-items-center justify-content-center text-white">
                                {{ m.unreadCount }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </a>
                    <div v-if="unreadCount === 0" class="text-center p-3">
                        <span class="text-secondary font-size-12">No new messages</span>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="   d-flex align-items-center dropdown-toggle" id="drop-down-arrow" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                <img :src="getAvatar(currentUser?.userId || currentUser?.UserId, currentUser?.avatar || currentUser?.Avatar)" class="img-fluid rounded-circle me-3" alt="user">
                

              </a>
              <div class="sub-drop dropdown-menu caption-menu" aria-labelledby="drop-down-arrow">
                <div class="card shadow-none m-0">
                  <div class="card-header border-bottom py-3">
                    <div class="header-title">
                      <h5 class="mb-0 text-primary fw-bold">Hello {{ (currentUser?.firstName || currentUser?.lastName) ? (currentUser.firstName + ' ' + (currentUser.lastName || '')).trim() : (currentUser?.username || 'User') }}</h5>
                      <span class="text-secondary font-size-12">Available</span>
                    </div>
                  </div>
                  <div class="card-body p-0 ">
                    <a href="javascript:void(0)" @click="openRoute('/profile')" class="iq-sub-card iq-bg-primary-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-primary">
                          <i class="ri-file-user-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">My Profile</h6>
                          <p class="mb-0 font-size-12">View personal profile details.</p>
                        </div>
                      </div>
                    </a>
                    <a href="javascript:void(0)" @click="openRoute('/profile/edit')" class="iq-sub-card iq-bg-warning-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-warning">
                          <i class="ri-profile-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">Edit Profile</h6>
                          <p class="mb-0 font-size-12">Modify your personal details.</p>
                        </div>
                      </div>
                    </a>
                    <a href="javascript:void(0)" @click="openRoute('/account-setting')" class="iq-sub-card iq-bg-info-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-info">
                          <i class="ri-account-box-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">Account settings</h6>
                          <p class="mb-0 font-size-12">Manage your account parameters.</p>
                        </div>
                      </div>
                    </a>
                    <a href="javascript:void(0)" @click="openRoute('/privacy-setting')" class="iq-sub-card iq-bg-danger-hover">
                      <div class="d-flex align-items-center">
                        <div class="rounded card-icon bg-soft-danger">
                          <i class="ri-lock-line"></i>
                        </div>
                        <div class="ms-3">
                          <h6 class="mb-0 ">Privacy Settings</h6>
                          <p class="mb-0 font-size-12">Control your privacy parameters.</p>
                        </div>
                      </div>
                    </a>
                    <div class="d-inline-block w-100 text-center p-3">
                    <a class="btn btn-primary iq-sign-btn" href="javascript:void(0)" @click="logout" role="button">Sign out<i class="ri-login-box-line ms-2"></i></a>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  </div>
</template>

<script>
import { store } from '../store'
import { getFriendList, setFriendStatus, getIncomingFriendList, getSentFriendList, deleteFriend, unfriendUser, cancelSendFriend } from '../api/friend'
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'

export default {
  name: 'TopNavbar',
  data() {
    return {
      activeTab: 'request', // 'request', 'friend', 'sent'
      friends: [], 
      sentRequests: [],
      
      // Total Counts
      totalRequests: 0,
      totalSent: 0,
      totalFriends: 0,

      // Pagination State
      reqPage: 0,
      reqLoading: false,
      reqHasMore: true,
      
      friendPage: 0,
      friendLoading: false,
      friendHasMore: true,
      
      sentPage: 0,
      sentLoading: false,
      sentHasMore: true,
      
      friendRequests: [], // Keeping for compatibility or remove if unused, but safety first
      // ... existing data
      notifications: [
        { img: '/assets/images/user/1.jpg', title: 'Emma Watson Bni', label: '95 MB', time: 'Just Now' },
        { img: '/assets/images/user/1.jpg', title: 'New customer is join', label: 'Cyst Bni', time: '5 days ago' },
        { img: '/assets/images/user/1.jpg', title: 'Two customer is left', label: 'Cyst Bni', time: '2 days ago' },
        { img: '/assets/images/user/1.jpg', title: 'New Mail from Fenny', label: 'Cyst Bni', time: '3 days ago' }
      ],
      searchQuery: '',
      realFriendRequests: [],
      currentUserId: null,
      currentUser: null,
      uniqueName: ''
    }
  },
  computed: {
    unreadConversations() {
      // Sort by latest message first
      return store.conversations
        .filter(c => c.isUnread)
        .sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0))
    },
    unreadCount() {
      // Count distinct conversations that are unread
      return this.unreadConversations.length
    },
    totalUnreadMessages() {
      // Sum distinct messages across all conversations, including fallback if count is missing but isUnread is true
      return store.conversations.reduce((sum, c) => sum + (Number(c.unreadCount) || (c.isUnread ? 1 : 0)), 0)
    },
    topUnreadMessages() {
      return this.unreadConversations.slice(0, 3)
    },
    displayFriendRequests() {
      // We display all loaded requests in the list, no need to slice 5 anymore for the main list
      return this.realFriendRequests
    },
    friendRequestCount() {
      return this.realFriendRequests.length
    }
  },
  methods: {
    handleHomeClick() {
      if (this.$route.path === '/') {
          store.triggerNewsfeedRefresh()
      } else {
          this.$router.push('/')
      }
    },
    handleScroll(e, type) {
        const { scrollTop, scrollHeight, clientHeight } = e.target
        // Load more when scrolled to bottom (within 20px threshold)
        if (scrollTop + clientHeight >= scrollHeight - 20) {
            if (type === 'request' && !this.reqLoading && this.reqHasMore) {
                this.fetchFriendRequests(true)
            } else if (type === 'friend' && !this.friendLoading && this.friendHasMore) {
                this.fetchFriends(true)
            } else if (type === 'sent' && !this.sentLoading && this.sentHasMore) {
                this.fetchSentRequests(true)
            }
        }
    },
    openChat(conversation) {
        const latestMsgId = conversation.latestMessageId || (Array.isArray(conversation.messages) && conversation.messages.length ? conversation.messages[conversation.messages.length-1].id : null)
        const lastSenderId = conversation.lastSenderId || (Array.isArray(conversation.messages) && conversation.messages.length ? (conversation.messages[conversation.messages.length-1].senderId || conversation.messages[conversation.messages.length-1].SenderId) : null)
        
        // Only mark as read if someone ELSE sent the message
        if (lastSenderId && String(lastSenderId) !== String(this.currentUserId)) {
            store.markAsRead(conversation.id, latestMsgId)
        } else {
            // Still clear local UI state even if we don't call backend
            store.markAsRead(conversation.id, null)
        }
        this.$emit('open-chat', conversation)
    },
    openFriendChat(friend) {
        // Try to find existing conversation from store first
        const existingConv = store.conversations.find(c => !c.isGroup && String(c.receiverId) === String(friend.id))
        const chatObj = existingConv ? { ...friend, conversationId: existingConv.id } : friend
        this.$emit('open-chat', chatObj)
    },
    openRoute(path) {
        this.$router.push(path)
    },
    goToUserProfile(userId) {
        if (!userId) return
        const currentId = this.currentUserId || (this.currentUser?.userId || this.currentUser?.UserId)
        if (String(userId) === String(currentId)) {
            this.$router.push('/profile')
        } else {
            this.$router.push('/search-result/' + userId)
        }
    },
    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('encryptedCredentials')
      this.$router.push('/login')
    },
    handleSearch() {
        const query = this.searchQuery.trim()
        if (!query) return

        // Check if query matches current user ID
        const token = localStorage.getItem('token')
        if (token) {
            try {
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                const currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id
                if (String(currentUserId) === String(query)) {
                    this.$router.push('/profile')
                    return
                }
            } catch (e) {
            }
        }

        this.$router.push('/search-result/' + query)
    },
    async fetchFriendRequests(loadMore = false) {
      if (this.reqLoading) return
      if (!loadMore) {
          // Initial load
          this.reqPage = 0
          this.reqHasMore = true
          this.realFriendRequests = []
      }
      
      this.reqLoading = true
      try {
        if (!this.currentUserId) {
          const token = localStorage.getItem('token')
          if (token) {
            const base64Url = token.split('.')[1]
            const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
            this.currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId
            this.uniqueName = decoded.unique_name || decoded.name || decoded.Username
          }
        }

        if (this.currentUserId && !this.currentUser) {
            const profileRes = await getUserProfile(this.currentUserId)
            if (profileRes?.success && profileRes.data) {
                this.currentUser = profileRes.data
            }
        }

        const skip = this.reqPage * 10
        const take = 10
        const res = await getIncomingFriendList(skip, take)
        const incoming = Array.isArray(res) ? res : (res?.data || [])
        
        // Extract total for Requests
        if (res.total !== undefined) this.totalRequests = res.total
        else if (res.data && res.data.total !== undefined) this.totalRequests = res.data.total

        if (incoming.length < take) {
            this.reqHasMore = false
        }

        const profilePromises = incoming.map(async (req) => {
            const senderId = req.senderId || req.SenderId
            if (!senderId) return null
            
            try {
                const profileRes = await getUserProfile(senderId)
                if (profileRes?.success && profileRes.data) {
                    const u = profileRes.data
                    const avatarPath = u.avatar || u.Avatar
                    return {
                        ...req,
                        senderName: `${u.firstName || u.FirstName || ''} ${u.lastName || u.LastName || ''}`.trim() || u.username || u.Username || `User ${senderId}`,
                        senderAvatar: this.getAvatar(senderId, avatarPath)
                    }
                }
            } catch (e) {}
            return { ...req, senderName: `User ${senderId}`, senderAvatar: this.getAvatar(null, null) }
        })
        
        const results = (await Promise.all(profilePromises)).filter(r => r !== null)
        
        if (loadMore) {
            this.realFriendRequests = [...this.realFriendRequests, ...results]
        } else {
            this.realFriendRequests = results
        }
        
        if (incoming.length > 0) {
            this.reqPage++
        }
      } catch (err) {
        this.reqHasMore = false
      } finally {
        this.reqLoading = false
      }
    },
    async fetchFriends(loadMore = false) {
      if (this.friendLoading) return
      if (!loadMore) {
          this.friendPage = 0
          this.friendHasMore = true
          this.friends = []
      }
      
      this.friendLoading = true
      try {
        const skip = this.friendPage * 10
        const take = 10
        const res = await getFriendList(skip, take) // returns list of friendships
        const rawList = Array.isArray(res) ? res : (res.data || [])
        
        // Extract total for Friends, if available, otherwise fallback to currentUser count
        if (res.total !== undefined) this.totalFriends = res.total
        else if (res.data && res.data.total !== undefined) this.totalFriends = res.data.total
        else if (this.currentUser && this.currentUser.friendCount !== undefined) this.totalFriends = this.currentUser.friendCount
        
        if (rawList.length < take) {
            this.friendHasMore = false
        }
        
        const profilePromises = rawList.map(async (f) => {
            // Logic: Pick the ID that is NOT me
            // SenderId or ReceiverId
            const sId = f.senderId || f.SenderId
            const rId = f.receiverId || f.ReceiverId
            
            // If I am sender, friend is receiver. If I am receiver, friend is sender.
            // If I'm neither (shouldn't happen for my friend list), default to one or skip.
            let targetId = null
            if (String(sId) === String(this.currentUserId)) {
                targetId = rId
            } else {
                targetId = sId
            }

            if (!targetId) return null

            try {
              const profileRes = await getUserProfile(targetId)
              if (profileRes?.success && profileRes.data) {
                const u = profileRes.data
                const avatarPath = u.avatar || u.Avatar
                return {
                  id: targetId,
                  img: this.getAvatar(targetId, avatarPath),
                  name: `${u.firstName || u.FirstName || ''} ${u.lastName || u.LastName || ''}`.trim() || u.username || u.Username || `User ${targetId}`,
                  role: 'Friend',
                  statusClass: 'status-online'
                }
              }
            } catch (err) { 
              console.error('[fetchFriends] Error fetching profile:', err);
            }
            return null
          })
          const profiles = (await Promise.all(profilePromises)).filter(p => p !== null)
          
          if (loadMore) {
              this.friends = [...this.friends, ...profiles]
          } else {
              this.friends = profiles
          }
          
          if (rawList.length > 0) {
              this.friendPage++
          }

      } catch (err) { 
          this.friendHasMore = false
      } finally {
          this.friendLoading = false
      }
    },
    async fetchSentRequests(loadMore = false) {
        if (this.sentLoading) return
        if (!loadMore) {
            this.sentPage = 0
            this.sentHasMore = true
            this.sentRequests = []
        }
        
        this.sentLoading = true
        try {
            const skip = this.sentPage * 10
            const take = 10
            const res = await getSentFriendList(skip, take)
            const allPending = (Array.isArray(res) ? res : (res.data || []))

            // Extract total for Sent Requests
            if (res.total !== undefined) this.totalSent = res.total
            else if (res.data && res.data.total !== undefined) this.totalSent = res.data.total
            
            // Filter: Only show requests where I am the SENDER
            const sentItems = allPending.filter(req => {
                const sId = req.senderId || req.SenderId
                return String(sId) === String(this.currentUserId)
            })
            
            if (allPending.length < take) {
                this.sentHasMore = false
            }
            
            const profilePromises = sentItems.map(async (req) => {
                const targetId = req.receiverId || req.ReceiverId
                if (!targetId) return null
                
                try {
                    const profileRes = await getUserProfile(targetId)
                    if (profileRes?.success && profileRes.data) {
                        const u = profileRes.data
                        const avatarPath = u.avatar || u.Avatar
                        return {
                            ...req,
                            targetId: targetId,
                            targetName: `${u.firstName || u.FirstName || ''} ${u.lastName || u.LastName || ''}`.trim() || u.username || u.Username,
                            targetAvatar: this.getAvatar(targetId, avatarPath)
                        }
                    }
                } catch (e) {}
                return { ...req, targetId: targetId, targetName: `User ${targetId}`, targetAvatar: this.getAvatar(null, null) }
            })
            
            const results = (await Promise.all(profilePromises)).filter(r => r !== null)
            
            if (loadMore) {
                this.sentRequests = [...this.sentRequests, ...results]
            } else {
                this.sentRequests = results
            }
            
            if (allPending.length > 0) {
                 this.sentPage++
            }
        } catch (err) { 
            this.sentHasMore = false
        } finally {
            this.sentLoading = false
        }
    },
    getAvatar(userId, avatarPath) {
        return getAvatar(userId, avatarPath)
    },
    async handleFriendAction(req, status) {
        try {
            // status 2 = accept/confirm, 0 = delete/reject
            const senderId = req.senderId || req.SenderId
            await setFriendStatus(senderId, status)
            
            // Success: Remove from local list
            this.realFriendRequests = this.realFriendRequests.filter(r => (r.senderId || r.SenderId) !== senderId)
            
            // Update Totals
            if (this.totalRequests > 0) this.totalRequests--
            
            // Refresh friends list if accepted
            if (status === 2) {
                this.totalFriends++
                this.fetchFriends(false) // Refresh list from scratch
            }
            
        } catch (err) {
            store.addNotification('Failed to update status. Please try again.', 'error')
        }
    },
    async cancelSentRequest(req) {
        try {
            const targetId = req.targetId
            await cancelSendFriend(targetId)
            
            this.sentRequests = this.sentRequests.filter(r => r.targetId !== targetId)
            if (this.totalSent > 0) this.totalSent--
            
        } catch (err) {
            store.addNotification('Failed to cancel request.', 'error')
        }
    },
    async handleUnfriend(friend) {
        const confirmed = await store.showConfirm(`Are you sure you want to unfriend ${friend.name}?`, 'Unfriend')
        if (!confirmed) return
        try {
            await unfriendUser(friend.id)
            this.friends = this.friends.filter(f => f.id !== friend.id)
            if (this.currentUser && this.currentUser.friendCount > 0) {
               this.currentUser.friendCount--
            }
            if (this.totalFriends > 0) this.totalFriends--
            
        } catch(err) {
            store.addNotification('Failed to unfriend.', 'error')
        }
    }
  },
  created() {
    this.fetchFriendRequests(false).then(() => {
        this.fetchFriends(false)
        this.fetchSentRequests(false)
    })
    store.fetchConversations()
  }
}
</script>

<style scoped>
.count-mail {
    position: absolute;
    top: -2px;
    right: -2px;
    background: transparent !important;
    color: #e60202 !important;
    font-size: 14px;
    font-weight: 900;
    padding: 0;
    line-height: 1;
    z-index: 10;
}

.orange-square-badge {
    background: #ff7043;
    width: 24px;
    height: 24px;
    border-radius: 4px;
    font-size: 13px;
}

.orange-circle-badge {
    background: #ff7043;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    font-size: 11px;
    font-weight: 700;
}

.sub-drop {
    box-shadow: 0 15px 40px rgba(0,0,0,0.25), 0 0 1px rgba(0,0,0,0.1) !important;
    border: 1px solid rgba(0,0,0,0.08) !important;
    border-radius: 15px !important;
    overflow: hidden !important;
}

.sub-drop .card {
    box-shadow: none !important; /* Let parent sub-drop handle shadow */
    border: none !important;
}

/* Redesign Search Mobile: Single Row (Logo - Search - Toggler) */
@media (max-width: 991px) {
    .iq-navbar-custom {
        height: auto !important;
        padding: 5px 10px !important;
    }

    .navbar {
        display: flex !important;
        flex-wrap: nowrap !important; /* Force single row */
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
    }

    .iq-navbar-logo {
        display: flex !important;
        width: auto !important;
    }

    .iq-navbar-logo a {
        display: none !important;
    }

    .iq-menu-bt {
        display: block !important;
        margin-right: 10px !important;
    }

    .iq-navbar-icons {
        display: flex !important;
        align-items: center !important;
        margin-left: 0 !important;
        flex: 1 !important;
        max-width: calc(100% - 60px) !important;
    }

    .navbar-list {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
    }

    .navbar-list li {
        padding: 0 5px !important;
        flex-shrink: 0 !important;
    }

    .navbar-list li.dropdown:last-child {
        margin-left: auto !important;
        padding-right: 0 !important;
    }

    .navbar-list li a i {
        font-size: 20px !important;
    }
    /* Fix Dropdown Alignment: Center relative to screen */
    .navbar-list li.nav-item.dropdown {
        position: static !important;
    }

    .sub-drop {
        width: calc(100vw - 30px) !important;
        max-width: 350px !important;
        left: 50% !important;
        right: auto !important;
        transform: translateX(-50%) !important;
        top: 100% !important;
        margin: 10px auto !important;
        border-radius: 15px !important;
        overflow: hidden !important;
        box-shadow: 0 15px 40px rgba(0,0,0,0.25), 0 0 1px rgba(0,0,0,0.1) !important;
        border: 1px solid rgba(0,0,0,0.08) !important;
    }

    .sub-drop-large {
        max-width: 350px !important;
    }
}
</style>
