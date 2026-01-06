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
        <div class="iq-search-bar device-search">
          <form action="#" class="searchbox" @submit.prevent="handleSearch">
            <a class="search-link" href="#" @click.prevent="handleSearch"><i class="ri-search-line"></i></a>
            <input type="text" class="text search-input" placeholder="Search ID User" 
                   v-model="searchQuery">
          </form>
        </div>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-label="Toggle navigation">
          <i class="ri-menu-3-line"></i>
        </button>
        <div class="collapse navbar-collapse" id="navbarSupportedContent">
          <ul class="navbar-nav  ms-auto navbar-list">
            <li>
              <a href="#" class="  d-flex align-items-center">
                <i class="ri-home-line"></i>
              </a>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="dropdown-toggle" id="group-drop" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"><i class="ri-group-line"></i></a>
              <div class="sub-drop sub-drop-large dropdown-menu" aria-labelledby="group-drop">
                <div class="card shadow-none m-0">
                  <div class="card-header d-flex justify-content-between bg-primary">
                    <div class="header-title">
                      <h5 class="mb-0 text-white">Friend Request</h5>
                    </div>
                    <small class="badge  bg-light text-dark ">{{ friendRequestCount }}</small>
                  </div>
                  <div class="card-body p-0">
                    <div class="iq-friend-request" v-for="req in displayFriendRequests" :key="req.senderId">
                      <div class="iq-sub-card iq-sub-card-big d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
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
                    <div v-if="realFriendRequests.length === 0" class="text-center p-3">
                        <span class="text-secondary">No pending requests</span>
                    </div>
                    <div v-if="realFriendRequests.length > 5" class="text-center">
                      <a href="#" class=" btn text-primary">View More Request</a>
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
                  <div class="card-header d-flex justify-content-between bg-primary">
                    <div class="header-title bg-primary">
                      <h5 class="mb-0 text-white">All Notifications</h5>
                    </div>
                    <small class="badge  bg-light text-dark">{{ notifications.length }}</small>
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
                            <small class="float-right font-size-12">{{ n.time }}</small>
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
                  <div class="card-header d-flex justify-content-between bg-primary">
                    <div class="header-title bg-primary">
                      <h5 class="mb-0 text-white">Unread Messages</h5>
                    </div>
                    <small class="badge bg-danger text-white">{{ totalUnreadMessages }}</small>
                  </div>
                  <div class="card-body p-0 ">
                    <a v-for="m in topUnreadMessages" href="javascript:void(0);" @click="openChat(m)" class="iq-sub-card" :key="m.id">
                      <div class="d-flex align-items-center">
                        <div class="">
                          <img class="avatar-40 rounded" :src="m.img" alt="">
                        </div>
                        <div class="ms-3 w-100">
                          <h6 class="mb-0 font-weight-bold text-primary">{{ m.name }}</h6>
                          <div class="d-flex justify-content-between align-items-center">
                            <small class="float-left font-size-12 text-dark font-weight-bold">New message</small>
                            <span class="badge badge-danger rounded-circle" style="width: 8px; height: 8px; display: inline-block;"></span>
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
                <img :src="currentUser?.avatar || currentUser?.Avatar || '/assets/images/user/1.jpg'" class="img-fluid rounded-circle me-3" alt="user">
                <div class="caption">
                  <h6 class="mb-0 line-height">{{ uniqueName || 'User' }}</h6>
                </div>
              </a>
              <div class="sub-drop dropdown-menu caption-menu" aria-labelledby="drop-down-arrow">
                <div class="card shadow-none m-0">
                  <div class="card-header  bg-primary">
                    <div class="header-title">
                      <h5 class="mb-0 text-white">Hello {{ currentUser?.firstName || currentUser?.FirstName || 'User' }} {{ currentUser?.lastName || currentUser?.LastName || '' }}</h5>
                      <span class="text-white font-size-12">Available</span>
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
import { getFriendList, setFriendStatus, getIncomingFriendList } from '../api/friend'
import { getUserProfile } from '../api/auth'

export default {
  name: 'TopNavbar',
  data() {
    return {
      friendRequests: [
        { img: '/assets/images/user/01.jpg', name: 'Jaques Amole', friends: '40 friends' },
        { img: '/assets/images/user/02.jpg', name: 'Lucy Tania', friends: '12 friends' },
        { img: '/assets/images/user/03.jpg', name: 'Manny Petty', friends: '3 friends' },
        { img: '/assets/images/user/04.jpg', name: 'Marsha Mello', friends: '15 friends' }
      ],
      notifications: [
        { img: '/assets/images/user/01.jpg', title: 'Emma Watson Bni', label: '95 MB', time: 'Just Now' },
        { img: '/assets/images/user/02.jpg', title: 'New customer is join', label: 'Cyst Bni', time: '5 days ago' },
        { img: '/assets/images/user/03.jpg', title: 'Two customer is left', label: 'Cyst Bni', time: '2 days ago' },
        { img: '/assets/images/user/04.jpg', title: 'New Mail from Fenny', label: 'Cyst Bni', time: '3 days ago' }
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
      // Sum distinct messages across all conversations
      return store.conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)
    },
    topUnreadMessages() {
      return this.unreadConversations.slice(0, 3)
    },
    displayFriendRequests() {
      // Show 5 latest received requests
      return [...this.realFriendRequests]
        .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
        .slice(0, 5)
    },
    friendRequestCount() {
      return this.realFriendRequests.length
    }
  },
  methods: {
    openChat(conversation) {
        store.markAsRead(conversation.id)
        this.$emit('open-chat', conversation)
    },
    openRoute(path) {
      this.$router.push(path)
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
        console.log('TopNavbar: token found:', !!token)
        if (token) {
            try {
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                console.log('TopNavbar: decoded token:', decoded)
                const currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id
                console.log('TopNavbar: currentUserId =', currentUserId, '| query =', query)
                if (String(currentUserId) === String(query)) {
                    console.log('TopNavbar: Redirecting to /profile')
                    this.$router.push('/profile')
                    return
                }
            } catch (e) {
                console.error('TopNavbar: token decode error:', e)
            }
        }

        this.$router.push('/search-result/' + query)
    },
    async fetchFriendRequests() {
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

        const res = await getIncomingFriendList(0, 100)
        const allReceived = Array.isArray(res) ? res : (res?.data || [])
        
        // They are already for me, but let's be double sure or just assign
        this.realFriendRequests = allReceived
      } catch (err) {
        console.error('TopNavbar: Failed to fetch data:', err)
      }
    },
    async handleFriendAction(req, status) {
        try {
            // status 2 = accept/confirm, 0 = delete/reject
            const senderId = req.senderId || req.SenderId
            await setFriendStatus(senderId, status)
            
            // Success: Remove from local list
            this.realFriendRequests = this.realFriendRequests.filter(r => (r.senderId || r.SenderId) !== senderId)
            
            alert(status === 2 ? 'Friend request confirmed!' : 'Friend request deleted.')
        } catch (err) {
            console.error('TopNavbar: Failed to set friend status:', err)
            alert('Failed to update status. Please try again.')
        }
    }
  },
  created() {
    this.fetchFriendRequests()
    // Optional: Refresh occasionally or use SignalR
    // setInterval(this.fetchFriendRequests, 30000)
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
        width: auto !important;
        flex-shrink: 0 !important;
        margin-right: 5px !important;
        padding-right: 0 !important;
    }

    .iq-navbar-logo span {
        display: none !important; /* Hide "TaHo" text on small mobile to save space */
    }

    .iq-search-bar.device-search {
        display: block !important;
        opacity: 1 !important;
        visibility: visible !important;
        flex: 1 !important; /* Occupy center space */
        min-width: 0 !important;
        margin: 0 5px !important;
        padding: 0 !important;
        order: 0; /* Default positioning between logo and toggler */
    }

    .iq-search-bar .searchbox {
        width: 100% !important;
    }

    .iq-search-bar .search-input {
        width: 100% !important;
        border-radius: 20px !important; /* Rounded style */
        background: #f0f2f5 !important;
        height: 35px !important;
        padding: 5px 35px 5px 15px !important;
        font-size: 13px !important;
    }

    .iq-search-bar .search-link {
        right: 10px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        font-size: 14px !important;
    }

    .navbar-toggler {
        flex-shrink: 0 !important;
        padding: 4px !important;
        font-size: 1rem !important;
        margin-left: 5px !important;
    }

    #navbarSupportedContent {
        width: 100% !important;
        position: absolute;
        top: 100%;
        left: 0;
        background: white;
        z-index: 1000;
    }
}
</style>
