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
            <!-- Mobile icons removed to avoid clutter as search is in sidebar -->
            <li>
              <a href="javascript:void(0);" class="d-flex align-items-center" @click="handleHomeClick">
                <i class="ri-home-line"></i>
              </a>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="dropdown-toggle position-relative" id="group-drop" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                <i class="ri-group-line"></i>
                <span v-if="totalRequests > 0 || unreadFriendCount > 0" class="dots"></span>
              </a>
              <div class="sub-drop sub-drop-large dropdown-menu" aria-labelledby="group-drop">
                <div class="card m-0" style="box-shadow: 0 5px 15px rgba(0,0,0,0.15); border: none;">
                  <div class="card-header d-flex justify-content-between p-0 align-items-stretch">
                     <div class="header-title p-3 cursor-pointer text-center d-flex align-items-center justify-content-center flex-column" 
                          :class="activeTab === 'request' ? 'text-primary fw-bold' : 'text-secondary'"
                          @click.stop="activeTab = 'request'"
                          :style="{ flex: 1, borderRight: '1px solid rgba(0,0,0,0.05)', borderBottom: '2px solid', borderBottomColor: activeTab === 'request' ? '#0ea5e9' : 'transparent', transition: 'all 0.3s ease' }">
                      <h5 class="mb-0 fw-bold" :class="activeTab === 'request' ? 'text-primary' : 'text-secondary'">Requests</h5>
                      <small class="badge bg-soft-primary text-primary mt-1">{{ totalRequests }}</small>
                    </div>
                    <div class="header-title p-3 cursor-pointer text-center d-flex align-items-center justify-content-center flex-column"
                         :class="activeTab === 'friend' ? 'text-primary fw-bold' : 'text-secondary'"
                         @click.stop="activeTab = 'friend'"
                         :style="{ flex: 1, borderRight: '1px solid rgba(0,0,0,0.05)', borderBottom: '2px solid', borderBottomColor: activeTab === 'friend' ? '#0ea5e9' : 'transparent', transition: 'all 0.3s ease' }">
                      <h5 class="mb-0 fw-bold" :class="activeTab === 'friend' ? 'text-primary' : 'text-secondary'">Friends</h5>
                      <small class="badge bg-soft-primary text-primary mt-1">{{ totalFriends }}</small>
                    </div>
                    <div class="header-title p-3 cursor-pointer text-center d-flex align-items-center justify-content-center flex-column"
                         :class="activeTab === 'sent' ? 'text-primary fw-bold' : 'text-secondary'"
                         @click.stop="activeTab = 'sent'"
                         :style="{ flex: 1, borderBottom: '2px solid', borderBottomColor: activeTab === 'sent' ? '#0ea5e9' : 'transparent', transition: 'all 0.3s ease' }">
                      <h5 class="mb-0 fw-bold" :class="activeTab === 'sent' ? 'text-primary' : 'text-secondary'">Sent</h5>
                      <small class="badge bg-soft-primary text-primary mt-1">{{ totalSent }}</small>
                    </div>
                  </div>
                  <div class="card-body p-0">
                    <!-- Tab 1: Friend Requests -->
                    <div v-if="activeTab === 'request'" id="request-list-scroll" class="p-0 w-100" style="max-height: 300px; overflow-y: auto;" @scroll="handleScroll($event, 'request')">
                        <div class="iq-friend-request" v-for="req in displayFriendRequests" :key="req.senderId">
                          <div class="iq-sub-card iq-sub-card-big d-flex align-items-center justify-content-between">
                            <div class="d-flex align-items-center cursor-pointer" @click="goToUserProfile(req.senderId)">
                              <img class="avatar-40 rounded" :src="req.avatar || '/assets/images/user/11.png'" alt="">
                              <div class="ms-3">
                                <h6 class="mb-0 ">{{ req.name }}</h6>
                                <p class="mb-0">{{ req.requestedAt ? new Date(req.requestedAt).toLocaleDateString() : '' }}</p>
                              </div>
                            </div>
                            <div class="d-flex align-items-center">
                              <a href="javascript:void(0);" @click.stop="handleFriendAction(req, 2)" class="me-2 btn btn-primary rounded">Confirm</a>
                              <a href="javascript:void(0);" @click.stop="handleFriendAction(req, 0)" class="btn btn-secondary rounded">Delete</a>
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
                                    <span v-if="store.isUserOnline(friend.id)" class="status-online" style="position:absolute; bottom:0; right:0; width:10px; height:10px; background:#198754; border-radius:50%; border:2px solid #fff;"></span>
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
                    <!-- Friend Notifications tab removed as per user request (merged into bell) -->
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="search-toggle dropdown-toggle position-relative" id="notification-drop" data-bs-toggle="dropdown">
                <i class="ri-notification-4-line"></i>
                <span v-if="unreadTotalCount > 0" class="count-mail">{{ unreadTotalCount }}</span>
              </a>
              <div class="sub-drop dropdown-menu" aria-labelledby="notification-drop">
                <div class="card shadow-none m-0">
                  <div class="card-header d-flex justify-content-between border-bottom py-3">
                    <div class="header-title">
                      <h5 class="mb-0 text-primary fw-bold">All Notifications</h5>
                    </div>
                    <div>
                        <a href="javascript:void(0);" @click.stop="handleMarkAllRead" class="text-primary font-size-12 me-2">Mark all as read</a>
                        <small class="badge bg-soft-primary text-primary">{{ unreadNotificationCount }}</small>
                    </div>
                  </div>
                  <div class="card-body p-0" 
                       id="notification-list-scroll"
                       style="max-height: 350px; overflow-y: auto;" 
                       @scroll="handleScroll($event, 'notification')">
                    <a v-for="n in notifications" href="javascript:void(0);" class="iq-sub-card" :key="n.id" 
                       @click.prevent="handleNotificationClick(n)"
                       :class="{ 'unread-bg': !n.isRead }">
                      <div class="d-flex align-items-center">
                        <div class="position-relative">
                          <img class="avatar-40 rounded" :src="n.img" alt="">
                          <span v-if="!n.isRead" class="position-absolute translate-middle p-1 bg-primary border border-light rounded-circle" style="top: 5px; left: 35px;"></span>
                        </div>
                        <div class="ms-3 w-100">
                          <h6 class="mb-0" :class="!n.isRead ? 'fw-bold' : ''">{{ n.title }}</h6>
                          <div class="d-flex justify-content-between align-items-center">
                            <p class="mb-0 font-size-13 text-dark">{{ n.label }}</p>
                            <small class="float-end font-size-11 text-secondary">{{ n.time }}</small>
                          </div>
                        </div>
                      </div>
                    </a>
                    <div v-if="notifLoading" class="text-center p-2">
                        <div class="spinner-border text-primary spinner-border-sm rounded-circle" role="status"></div>
                    </div>
                    <div v-if="notifications.length === 0 && !notifLoading" class="text-center p-3 text-secondary">
                        No notifications
                    </div>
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
              <a href="#" class="d-flex align-items-center dropdown-toggle position-relative" id="drop-down-arrow" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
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
import { formatTime } from '../utils/time'
import { getFriendList, setFriendStatus, getIncomingFriendList, getSentFriendList, deleteFriend, unfriendUser, cancelSendFriend } from '../api/friend'
import { getNotifications, markAsRead, markAllAsRead } from '../api/notification'
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'
import signalRService from '../services/signalR'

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
      unreadFriendCount: 0,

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
      
      friendRequests: [], // Keeping for compatibility
      notifications: [],
      searchQuery: '',
      showMobileSearch: false,
      realFriendRequests: [],
      currentUserId: null,
      currentUser: null,
      uniqueName: '',
      unreadNotificationCount: 0,
      notifSkip: 0,
      notifTake: 5,
      notifLoading: false,
      notifHasMore: true
    }
  },
  computed: {
    store() {
      return store
    },
    unreadConversations() {
      return store.conversations
        .filter(c => c.isUnread)
        .sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0))
    },
    unreadCount() {
      return this.unreadConversations.length
    },
    totalUnreadMessages() {
      return store.conversations.reduce((sum, c) => sum + (Number(c.unreadCount) || (c.isUnread ? 1 : 0)), 0)
    },
    topUnreadMessages() {
      return this.unreadConversations.slice(0, 3)
    },
    unreadTotalCount() {
      return this.notifications.filter(n => !n.isRead).length
    },
    socialNotifications() {
      const socialTypes = ['Like', 'Comment', 'Share', 'Tag']
      return this.notifications.filter(n => socialTypes.includes(n.type))
    },
    friendNotifications() {
      const friendTypes = ['FriendRequest', 'FriendAccept']
      return this.notifications.filter(n => friendTypes.includes(n.type))
    },
    displayFriendRequests() {
      return this.realFriendRequests
    },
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
        if (scrollTop + clientHeight >= scrollHeight - 20) {
            if (type === 'request' && !this.reqLoading && this.reqHasMore) {
                this.fetchFriendRequests(true)
            } else if (type === 'friend' && !this.friendLoading && this.friendHasMore) {
                this.fetchFriends(true)
            } else if (type === 'sent' && !this.sentLoading && this.sentHasMore) {
                this.fetchSentRequests(true)
            } else if (type === 'notification' && !this.notifLoading && this.notifHasMore) {
                this.fetchNotifications(true)
            }
        }
    },
    openChat(conversation) {
        const lastSenderId = conversation.lastSenderId || (Array.isArray(conversation.messages) && conversation.messages.length ? (conversation.messages[conversation.messages.length-1].senderId || conversation.messages[conversation.messages.length-1].SenderId) : null)
        const latestMsgId = conversation.latestMessageId || (Array.isArray(conversation.messages) && conversation.messages.length ? conversation.messages[conversation.messages.length-1].id : null)
        
        if (lastSenderId && String(lastSenderId) !== String(this.currentUserId)) {
            store.markAsRead(conversation.id, latestMsgId)
        } else {
            store.markAsRead(conversation.id, null)
        }
        this.$emit('open-chat', conversation)
    },
    openFriendChat(friend) {
        const existingConv = store.conversations.find(c => !c.isGroup && String(c.receiverId) === String(friend.id))
        const chatObj = existingConv ? { ...friend, conversationId: existingConv.id } : friend
        this.$emit('open-chat', chatObj)
    },
    openRoute(path) {
        this.$router.push(path)
    },
    handleNotificationClick(n) {
        if (n.link && n.link !== '#') {
            this.$router.push(n.link)
        }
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

        this.showMobileSearch = false
        const token = localStorage.getItem('token')
        const decoded = this.decodeToken(token)
        if (decoded) {
            const currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id
            if (String(currentUserId) === String(query)) {
                this.$router.push('/profile')
                return
            }
        }
        this.$router.push({ path: '/search', query: { q: query } })
    },
    decodeToken(token) {
        if (!token) return null
        try {
            const parts = token.split('.')
            if (parts.length !== 3) return null
            const base64Url = parts[1]
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            const pad = base64.length % 4
            const paddedBase64 = pad ? base64 + '='.repeat(4 - pad) : base64
            return JSON.parse(atob(paddedBase64))
        } catch (e) {
            console.error('[TopNavbar] decodeToken error:', e)
            return null
        }
    },
    async fetchFriendRequests(loadMore = false) {
      if (this.reqLoading) return
      if (!loadMore) {
          this.reqPage = 0
          this.reqHasMore = true
          this.realFriendRequests = []
      }
      
      this.reqLoading = true
      try {
        if (!this.currentUserId) {
          const token = localStorage.getItem('token')
          const decoded = this.decodeToken(token)
          if (decoded) {
            this.currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub 
            this.uniqueName = decoded.unique_name || decoded.name || decoded.Username
          }
        }

        if (this.currentUserId && !this.currentUser) {
            const profileRes = await getUserProfile(this.currentUserId)
            if (profileRes?.success && profileRes.data) {
                this.currentUser = profileRes.data
            }
        }

        const res = await getIncomingFriendList(this.reqPage * 10, 10)
        if (res?.success) {
            const list = res.data || []
            if (list.length < 10) this.reqHasMore = false
            
            const formattedList = list.map(req => {
                const u = req // The response directly contains user info at top level for ListRequestFriend usually, or mapped
                // The snippet in screenshot showed: firstName, lastName, avatar at top level
                const fName = req.firstName || req.FirstName || ''
                const lName = req.lastName || req.LastName || ''
                const fullName = `${fName} ${lName}`.trim() || req.username || req.Username || 'Unknown'
                const userAvatar = getAvatar(req.friendId || req.senderId, req.avatar || req.Avatar)

                return {
                    id: req.friendId || req.id,
                    senderId: req.senderId || req.SenderId,
                    name: fullName,
                    avatar: userAvatar,
                    username: req.username,
                    requestedAt: req.requestedAt || req.RequestedAt,
                    status: req.status || req.Status,
                    sender: {
                        id: req.senderId || req.SenderId,
                        avatar: userAvatar,
                        name: fullName
                    }
                }
            })

            if (loadMore) {
                this.realFriendRequests = [...this.realFriendRequests, ...formattedList]
            } else {
                this.realFriendRequests = formattedList
            }
            this.totalRequests = res.total || this.realFriendRequests.length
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
            if (!this.currentUserId) {
                const token = localStorage.getItem('token')
                const decoded = this.decodeToken(token)
                if (decoded) {
                    this.currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub 
                }
            }

            const res = await getFriendList(this.friendPage * 10, 10)
            if (res?.success) {
                const list = res.data || []
                if (list.length < 10) this.friendHasMore = false
                
                const enrichedList = await Promise.all(list.map(async (item) => {
                    const senderId = item.senderId || item.SenderId
                    const receiverId = item.receiverId || item.ReceiverId
                    
                    // Determine which ID is the friend
                    let friendId = senderId
                    if (String(senderId) === String(this.currentUserId)) {
                        friendId = receiverId
                    }

                    try {
                        const profileRes = await getUserProfile(friendId)
                        if (profileRes?.success && profileRes.data) {
                            const u = profileRes.data
                            return {
                                ...item,
                                id: friendId,
                                name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username,
                                img: this.getAvatar(friendId, u.avatar)
                            }
                        }
                    } catch (e) { }
                    
                    return { 
                        ...item, 
                        id: friendId, 
                        name: 'User ' + friendId, 
                        img: this.getAvatar(null, null) 
                    }
                }))

                if (loadMore) {
                    this.friends = [...this.friends, ...enrichedList]
                } else {
                    this.friends = enrichedList
                }
                this.totalFriends = res.total || this.friends.length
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
            const res = await getSentFriendList(this.sentPage * 10, 10)
            const allPending = res?.data || []
            if (allPending.length < 10) this.sentHasMore = false
            
            const profilePromises = allPending.map(async (req) => {
                const targetId = req.receiverId || req.ReceiverId
                try {
                    const profileRes = await getUserProfile(targetId)
                    if (profileRes?.success && profileRes.data) {
                        const u = profileRes.data
                        return {
                            ...req,
                            targetId: targetId,
                            targetName: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username,
                            targetAvatar: this.getAvatar(targetId, u.avatar)
                        }
                    }
                } catch (e) {}
                return { ...req, targetId: targetId, targetName: `User ${targetId}`, targetAvatar: this.getAvatar(null, null) }
            })
            
            const results = await Promise.all(profilePromises)
            if (loadMore) {
                this.sentRequests = [...this.sentRequests, ...results]
            } else {
                this.sentRequests = results
            }
            this.totalSent = res.total || this.sentRequests.length
            this.sentPage++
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
            const senderId = req.senderId || req.SenderId
            await setFriendStatus(senderId, status)
            this.realFriendRequests = this.realFriendRequests.filter(r => (r.senderId || r.SenderId) !== senderId)
            if (this.totalRequests > 0) this.totalRequests--
            if (status === 2) {
                this.totalFriends++
                this.fetchFriends(false)
            }
        } catch (err) {
            store.addNotification('Failed to update status.', 'error')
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
    },
    async fetchNotifications(loadMore = false) {
        if (this.notifLoading) return
        if (!loadMore) {
            this.notifSkip = 0
            this.notifHasMore = true
            this.notifications = []
        }
        if (!this.notifHasMore) return

        this.notifLoading = true
        try {
            const token = localStorage.getItem('token')
            if (!token) return
            const decoded = this.decodeToken(token)
            this.currentUserId = decoded ? (decoded.userId || decoded.nameid || decoded.UserID || decoded.id) : null

            const res = await getNotifications(this.notifSkip, this.notifTake)
            
            let list = []
            let unreadCountFromBackend = 0

            if (Array.isArray(res)) {
                list = res
            } else if (res && (res.data || res.Data)) {
                list = res.data || res.Data || []
                unreadCountFromBackend = res.unreadCount !== undefined ? res.unreadCount : (res.UnreadCount || 0)
            }

            if (!Array.isArray(list)) list = []
            
            if (list.length < this.notifTake) {
                this.notifHasMore = false
            }

            const newList = list.map(n => {
                const id = n.id || n.NotificationId || n.notificationId
                const senderId = n.senderId || n.SenderId || 0
                const createdAt = n.createdAt || n.CreatedAt || n.created_at
                const senderAvatar = n.senderAvatar || n.SenderAvatar || n.sender_avatar
                const senderName = n.senderName || n.SenderName || n.sender_name || 'Người dùng'
                const message = n.message || n.Message
                const type = n.type || n.Type
                const link = n.link || n.Link || '#'
                const isRead = n.isRead !== undefined ? n.isRead : (n.IsRead !== undefined ? n.IsRead : false)

                return {
                    id,
                    img: this.getAvatar(senderId, senderAvatar),
                    userId: senderId,
                    name: senderName,
                    desc: message,
                    title: senderName, 
                    label: message, 
                    time: this.formatTime(createdAt),
                    isRead: isRead,
                    link: link,
                    type: type
                }
            })

            if (loadMore) {
                this.notifications = [...this.notifications, ...newList]
            } else {
                this.notifications = newList
            }
            
            this.notifSkip += newList.length
            
            if (!loadMore || unreadCountFromBackend > 0) {
                this.unreadNotificationCount = unreadCountFromBackend || this.notifications.filter(n => !n.isRead).length
            }
        } catch (err) {
            console.error('[TopNavbar] fetchNotifications Error:', err)
            this.notifHasMore = false
        } finally {
            this.notifLoading = false
        }
    },
    async handleNotificationClick(n) {
        const link = n.link || '#'
        const userId = n.userId || 0
        console.log('Notification clicked debug:', { id: n.id, type: n.type, link, userId })
        
        // Final navigation logic
        const navigate = async () => {
            if (n.type === 'GroupJoined') {
                // 1. Refresh conversations to make sure we have the latest data
                await store.fetchConversations()
                
                // 2. Extract conversationId from link (format: /chat/{id})
                const parts = link.split('/')
                const convId = parts[parts.length - 1]
                
                if (convId) {
                    const conv = store.conversations.find(c => String(c.id) === String(convId))
                    if (conv) {
                        this.$emit('open-chat', conv)
                        return // Exit early as we've handled it with a popup
                    }
                }
            }

            if (link && link !== '#') {
                this.$router.push(link)
            } else if (userId) {
                this.goToUserProfile(userId)
            }
        }

        if (!n.isRead) {
            try {
                // Call markAsRead but don't wait for it to block navigation if it's slow/fails
                markAsRead(n.id).catch(e => console.error('Silent fail markAsRead:', e))
                n.isRead = true
                if (this.unreadNotificationCount > 0) this.unreadNotificationCount--
            } catch (e) {
                console.error('Error in click handler read status:', e)
            }
        }

        navigate()
    },
    async handleMarkAllRead(category = 'all') {
        await markAllAsRead()
        if (category === 'social') {
            this.socialNotifications.forEach(n => n.isRead = true)
        } else if (category === 'friend') {
            this.friendNotifications.forEach(n => n.isRead = true)
        } else {
            this.notifications.forEach(n => n.isRead = true)
        }
        this.unreadNotificationCount = this.notifications.filter(n => !n.isRead).length
    },
    formatTime(dateStr) {
        return formatTime(dateStr, true)
    }
  },
  created() {
    const token = localStorage.getItem('token')
    const decoded = this.decodeToken(token)
    if (decoded) {
        this.currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub 
        this.uniqueName = decoded.unique_name || decoded.name || decoded.Username
    }

    this.fetchNotifications()
    this.fetchFriendRequests(false).then(() => {
        this.fetchFriends(false)
        this.fetchSentRequests(false)
    })
    store.fetchConversations()
    
    this.notificationListener = (notif) => {
        const notifId = notif.id || notif.Id
        // Deduplicate: If notification with this ID already exists, skip
        if (this.notifications.some(x => x.id === notifId)) return

        const senderId = notif.senderId || notif.SenderId || 0
        const message = notif.message || notif.Message
        this.notifications.unshift({
            id: notifId,
            img: this.getAvatar(senderId, notif.senderAvatar || notif.SenderAvatar),
            userId: senderId,
            name: notif.senderName || notif.SenderName || 'Người dùng',
            desc: message,
            title: message, 
            label: '',
            time: 'Just now',
            isRead: false,
            link: notif.link || notif.Link || '#',
            type: notif.type || notif.Type
        })
        this.unreadNotificationCount++

        const type = notif.type || notif.Type
        if (type === 'FriendRequest') this.fetchFriendRequests(false)
        else if (type === 'FriendAccept') {
            this.fetchFriends(false)
            this.fetchFriendRequests(false)
        } else if (['GroupJoined', 'GroupKicked', 'Message'].includes(type)) {
            store.fetchConversations()
        }
        
        if (store.addNotification) {
            store.addNotification(message, 'info')
        }
    }

    signalRService.onReceiveNotification(this.notificationListener)
  },
  beforeUnmount() {
    if (this.notificationListener) {
        signalRService.offReceiveNotification(this.notificationListener)
    }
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

.unread-bg {
    background-color: rgba(50, 161, 255, 0.15) !important; /* Made darker/more visible */
    border-left: 3px solid #0ea5e9; /* Add a left border for emphasis */
}

.unread-bg:hover {
    background-color: rgba(14, 165, 233, 0.12) !important;
}

.dots {
    height: 10px;
    width: 10px;
    font-size: 0;
    text-align: center;
    padding: 0;
    position: absolute;
    top: 5px;
    right: 5px;
    border-radius: 50%;
    line-height: 10px;
    background-color: #e60202;
}

/* Hide dots/badges on the top-right user avatar specifically */
#drop-down-arrow .status-online,
#drop-down-arrow .status-offline,
#drop-down-arrow .status-away,
#drop-down-arrow::before, 
#drop-down-arrow::after,
.iq-user-dropdown .status,
.iq-user-dropdown .dots {
    display: none !important;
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
    box-shadow: 0 15px 50px rgba(0,0,0,0.2) !important;
    border: 1.5px solid rgba(0,0,0,0.1) !important;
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

    /* Refined Mobile Search Styles */
    .search-mobile-container {
        background: white !important;
        border-bottom: 1px solid #f1f1f1 !important;
    }

    body.dark-mode .search-mobile-container {
        background: #1c1c2d !important;
        border-bottom: 1px solid #2e2e42 !important;
    }

    .search-input-mobile {
        background: #e5f2ff !important; /* bg-soft-primary */
        border: none !important;
        border-radius: 10px !important;
        height: 45px !important;
        padding-right: 45px !important;
        color: #0ea5e9 !important;
        font-weight: 500;
    }

    body.dark-mode .search-input-mobile {
        background: #2e2e42 !important;
        color: #f1f5f9 !important;
    }

    .search-input-mobile::placeholder {
        color: #8da2b7 !important;
    }

    .search-mobile-btn {
        transition: transform 0.2s ease;
        z-index: 5;
        cursor: pointer;
    }

    .search-mobile-btn:active {
        transform: scale(0.9) translateY(-50%);
    }
}
</style>
