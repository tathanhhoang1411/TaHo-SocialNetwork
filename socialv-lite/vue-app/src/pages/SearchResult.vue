<template>
  <div class="search-page-wrapper">
    <!-- Search Mode UI -->
    <div v-if="isSearchMode" class="search-page-container container-fluid py-4 py-lg-5 px-lg-5">
      <div class="row justify-content-center">
        <div class="col-lg-11 col-xl-10">
          
          <!-- Simplified Header Section -->
          <div class="search-minimal-header mb-4 animate__animated animate__fadeIn">
            <div class="d-flex align-items-baseline gap-3">
              <h1 class="h3 fw-black mb-0">Search Results</h1>
              <p class="text-secondary mb-0 font-size-14" v-if="searchQuery">
                for <span class="fw-bold text-primary">"{{ searchQuery }}"</span>
              </p>
            </div>
            <div class="text-secondary font-size-13 mt-1">
              Found <span class="fw-bold">{{ totalResults }}</span> total items
            </div>
          </div>

          <!-- Premium Pill Tabs -->
          <div class="tabs-container mb-4 animate__animated animate__fadeInUp">
            <div class="pill-tabs-wrapper d-flex justify-content-center">
              <div class="pill-tabs">
                <button class="pill-tab" :class="{ active: activeTab === 'all' }" @click="changeTab('all')">
                  <i class="ri-apps-2-line me-2"></i> Everything
                </button>
                <button class="pill-tab" :class="{ active: activeTab === 'users' }" @click="changeTab('users')">
                  <i class="ri-group-line me-2"></i> People
                  <span class="badge-count" v-if="totalUsers > 0">{{ totalUsers }}</span>
                </button>
                <button class="pill-tab" :class="{ active: activeTab === 'posts' }" @click="changeTab('posts')">
                  <i class="ri-article-line me-2"></i> Posts
                  <span class="badge-count" v-if="totalPosts > 0">{{ totalPosts }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Content Area -->
          <div class="search-content p-2 p-lg-0">
            <!-- Skeleton Loading Initial -->
            <div v-if="loading && isFirstLoad" class="row">
              <div v-for="i in 6" :key="i" class="col-md-6 mb-4">
                <div class="skeleton-card-premium"></div>
              </div>
            </div>

            <div v-else>
              <!-- People Section -->
              <div v-if="activeTab === 'all' || activeTab === 'users'" class="mb-5">
                <div class="d-flex align-items-center justify-content-between mb-4 px-3">
                  <div class="d-flex align-items-center">
                    <div class="section-indicator-premium me-3 gradient-blue"></div>
                    <h3 class="mb-0 fw-black font-size-24">People</h3>
                  </div>
                </div>

                <div v-if="users.length > 0" class="row g-4">
                  <div v-for="(u, index) in users" :key="u.userId || u.UserId" class="col-md-6 col-lg-4">
                    <div class="user-card-premium p-4 animate__animated animate__fadeInUp" :style="{ animationDelay: (index * 0.05) + 's' }">
                      <div class="text-center">
                        <div class="avatar-wrapper-premium mb-3 mx-auto">
                          <img :src="getAvatarUrl(u.userId || u.UserId, u.avatar || u.Avatar)" 
                               class="img-fluid rounded-circle" 
                               @click="goToProfile(u.userId || u.UserId)" />
                          <div class="status-ring bg-success border-white border-3"></div>
                        </div>
                        <h5 class="mb-1 fw-bold text-truncate" @click="goToProfile(u.userId || u.UserId)">
                          {{ getFullName(u) }}
                        </h5>
                        <p class="text-secondary font-size-13 mb-3">@{{ u.username || u.Username }}</p>
                        
                        <div class="d-flex gap-2 justify-content-center">
                          <button class="btn btn-primary-premium flex-grow-1" @click="goToProfile(u.userId || u.UserId)">
                            View Profile
                          </button>
                          <button class="btn btn-soft-secondary-premium icon-btn" @click="handleMessageForUser(u)">
                            <i class="ri-chat-smile-2-line"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div v-else-if="activeTab === 'users'" class="empty-state-search p-5">
                   <div class="empty-icon-wrapper mb-4">
                     <i class="ri-user-search-line"></i>
                   </div>
                   <h3 class="fw-bold mb-2">No users found</h3>
                   <p class="text-muted">Maybe try a different name or username?</p>
                </div>
              </div>

              <!-- Posts Section -->
              <div v-if="activeTab === 'all' || activeTab === 'posts'">
                <div class="d-flex align-items-center justify-content-between mb-4 px-3">
                  <div class="d-flex align-items-center">
                    <div class="section-indicator-premium me-3 gradient-warning"></div>
                    <h3 class="mb-0 fw-black font-size-24">Posts & Reviews</h3>
                  </div>
                </div>

                <div v-if="posts.length > 0" class="posts-feed-redesign">
                  <div v-for="(post, index) in posts" :key="post.ReviewId || post.reviewId" class="mb-4 animate__animated animate__fadeInUp" :style="{ animationDelay: (index * 0.1) + 's' }">
                    <ReviewItem :review="post" class="review-item-premium" />
                  </div>
                </div>
                
                <div v-else-if="activeTab === 'posts'" class="empty-state-search p-5">
                   <div class="empty-icon-wrapper mb-4 color-warning">
                     <i class="ri-article-line"></i>
                   </div>
                   <h3 class="fw-bold mb-2">No posts discovered</h3>
                   <p class="text-muted">We couldn't find any reviews matching your query.</p>
                </div>
              </div>

              <!-- Loading more loader -->
              <div v-if="loading && !isFirstLoad" class="text-center py-5">
                 <div class="discovery-loader">
                    <div class="pulse-loader"></div>
                    <span class="ms-3 text-primary fw-bold text-uppercase tracking-widest font-size-12">Expanding Search...</span>
                 </div>
              </div>

              <!-- Empty Final State -->
              <div v-if="totalResults === 0 && !loading" class="no-results-final text-center py-5 animate__animated animate__zoomIn">
                 <div class="no-results-content p-5">
                    <div class="ghost-icon mb-4">
                        <i class="ri-ghost-smile-line"></i>
                    </div>
                    <h2 class="display-6 fw-black mb-3">Aww, Snap!</h2>
                    <p class="text-muted font-size-18 mb-4">We've looked everywhere, but "{{ searchQuery }}" remains a mystery.</p>
                    <div class="d-flex justify-content-center gap-3 mt-4">
                       <button class="btn btn-gradient-primary-lg" @click="$router.push('/')">Explore Feed</button>
                       <button class="btn btn-outline-premium-lg" @click="resetSearchState">
                          <i class="ri-refresh-line me-2"></i>Retry
                       </button>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Individual Profile Mode UI -->
    <div v-else class="container py-4">
      <div class="row">
        <div class="col-lg-12">
          <div class="card shadow-sm border-0 overflow-hidden">
            <div class="card-body profile-page p-0">
              <div v-if="loading" class="text-center p-5">
                <div class="spinner-border text-primary" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </div>

              <div v-else-if="error || !user" class="text-center p-5">
                <div class="text-danger mb-3">
                  <i class="ri-error-warning-line" style="font-size: 4rem;"></i>
                </div>
                <h3>User Not Found</h3>
                <p class="text-secondary">Could not find any user with ID: <strong>{{ $route.params.id }}</strong></p>
              </div>

              <div v-else class="profile-header">
                <div class="position-relative">
                  <img src="/assets/images/page-img/profile-bg1.jpg" alt="profile-bg" class="rounded img-fluid w-100" style="height: 250px; object-fit: cover;">
                </div>
                <div class="user-detail text-center mb-3">
                  <div class="profile-img">
                    <img :src="getAvatarUrl(user.userId || user.id, user.avatar)" 
                         alt="profile-img" 
                         class="avatar-profile-large cursor-zoom-in" 
                         @click="zoomAvatar" />
                  </div>
                  <div class="profile-detail mt-2">
                    <h3 class="mb-1 fw-bold">{{ getFullName(user) }}</h3>
                    <p class="text-muted mb-0">@{{ user.username }}</p>
                  </div>
                </div>
                <div class="profile-info p-3 d-flex align-items-center justify-content-between position-relative">
                  <div class="social-links">
                    <div class="mt-2 text-center" style="min-width: 200px;">
                        <button v-if="friendStatus === 'none'" 
                                class="btn btn-primary px-4" 
                                @click="handleFriendAction('add')"
                                :disabled="statusLoading">
                            <i class="ri-user-add-line me-1"></i> Add Friend
                        </button>

                        <button v-else-if="friendStatus === 'sent'" 
                                class="btn btn-warning text-white px-4" 
                                @click="handleFriendAction('cancel')"
                                :disabled="statusLoading">
                            <i class="ri-user-unfollow-line me-1"></i> Cancel Request
                        </button>

                          <div v-else-if="friendStatus === 'received'">
                              <button class="btn btn-primary me-2 px-4" 
                                      @click="handleFriendAction('accept')"
                                      :disabled="statusLoading">
                                  Accept
                              </button>
                              <button class="btn btn-danger px-4" 
                                      @click="handleFriendAction('reject')"
                                      :disabled="statusLoading">
                                  Reject
                              </button>
                          </div>

                        <div v-else-if="friendStatus === 'friends'" class="dropdown d-inline-block">
                            <button class="btn btn-success dropdown-toggle px-4" type="button" data-bs-toggle="dropdown">
                                <i class="ri-check-line me-1"></i> Friends
                            </button>
                            <ul class="dropdown-menu shadow-sm">
                                <li><a class="dropdown-item text-danger py-2" href="javascript:void(0)" @click="handleFriendAction('unfriend')"><i class="ri-user-unfollow-line me-2"></i>Unfriend</a></li>
                            </ul>
                        </div>
                        
                        <button class="btn btn-soft-primary ms-2 px-4" @click="handleMessage">
                            <i class="ri-chat-1-line me-1"></i> Message
                        </button>
                    </div>
                  </div>
                  <div class="social-info">
                    <ul class="social-data-block d-flex align-items-center justify-content-between list-inline p-0 m-0">
                      <li class="text-center ps-3"><h6>Posts</h6><p class="mb-0">0</p></li>
                      <li class="text-center ps-4"><h6>Friend Count</h6><p class="mb-0">{{ user.friendCount || 0 }}</p></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="card mt-3 shadow-sm border-0" v-if="user && !loading">
              <div class="card-header d-flex justify-content-between bg-transparent border-bottom-0 pb-0">
                  <div class="header-title">
                      <h4 class="card-title fw-bold">About User</h4>
                  </div>
              </div>
              <div class="card-body">
                  <div class="user-bio mb-4 p-3 bg-light rounded shadow-none">
                      <p class="mb-0">{{ user.bio || 'No bio available' }}</p>
                  </div>
                  <div class="row">
                      <div class="col-md-6 mb-3">
                          <label class="text-muted font-size-12 text-uppercase fw-bold mb-1">Username</label>
                          <p class="mb-0">@{{ user.username }}</p>
                      </div>
                      <div class="col-md-6 mb-3">
                          <label class="text-muted font-size-12 text-uppercase fw-bold mb-1">Address</label>
                          <p class="mb-0">{{ user.address || 'Not specified' }}</p>
                      </div>
                      <div class="col-md-6 mb-3">
                          <label class="text-muted font-size-12 text-uppercase fw-bold mb-1">Phone</label>
                          <p class="mb-0">{{ user.phone ? user.phone.trim() : 'Not specified' }}</p>
                      </div>
                      <div class="col-md-6 mb-3">
                          <label class="text-muted font-size-12 text-uppercase fw-bold mb-1">Birth Date</label>
                          <p class="mb-0">{{ formatDate(user.birthDate) }}</p>
                      </div>
                      <div class="col-md-6 mb-3">
                          <label class="text-muted font-size-12 text-uppercase fw-bold mb-1">Gender</label>
                          <p class="mb-0">{{ getGender(user.gender) }}</p>
                      </div>
                      <div class="col-md-6 mb-3">
                          <label class="text-muted font-size-12 text-uppercase fw-bold mb-1">Country</label>
                          <p class="mb-0">{{ user.countryCode || 'N/A' }}</p>
                      </div>
                      <div class="col-md-6 mb-0">
                          <label class="text-muted font-size-12 text-uppercase fw-bold mb-1">Relationships</label>
                          <p class="mb-0"><i class="ri-heart-line text-danger me-1"></i> {{ getMaritalStatus(user.material || user.marital) }}</p>
                      </div>
                   </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ReviewItem from '../components/ReviewItem.vue'
import { getUserProfile } from '../api/auth'
import { sendFriendRequest, setFriendStatus, unfriendUser, getFriendList, getIncomingFriendList } from '../api/friend'
import { globalSearch } from '../api/search'
import { getAvatar } from '../utils/avatar'
import { inject } from 'vue'
import { store } from '../store'

export default {
  name: 'SearchResult',
  components: {
    ReviewItem
  },
  setup() {
      const openChat = inject('openChat')
      return { openChat }
  },
  data() {
    return {
      loading: false,
      isFirstLoad: true,
      error: null,
      user: null, // For single profile mode
      users: [],  // For search results
      posts: [],  // For search results
      totalUsers: 0,
      totalPosts: 0,
      friendStatus: 'none',
      currentUserId: null,
      statusLoading: false,
      activeTab: 'all', // all, users, posts
      searchQuery: '',

      // Pagination state
      userSkip: 0,
      userTake: 5,
      reviewSkip: 0,
      reviewTake: 5,
      hasMoreUsers: true,
      hasMorePosts: true
    }
  },
  computed: {
    isSearchMode() {
      return this.$route.path === '/search' || !!this.$route.query.q
    },
    totalResults() {
      return this.totalUsers + this.totalPosts
    }
  },
  watch: {
    '$route.params.id': {
      immediate: true,
      handler(newId) {
        if (newId && !this.isSearchMode) {
            this.fetchUser(newId)
        }
      }
    },
    '$route.query.q': {
      immediate: true,
      handler(newQuery) {
        if (this.isSearchMode && newQuery) {
          this.searchQuery = newQuery
          this.resetSearch()
          this.performSearch(newQuery)
        }
      }
    }
  },
  mounted() {
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    resetSearch() {
      this.users = []
      this.posts = []
      this.userSkip = 0
      this.reviewSkip = 0
      this.hasMoreUsers = true
      this.hasMorePosts = true
      this.isFirstLoad = true
    },
    changeTab(tab) {
        this.activeTab = tab
        // When switching tabs, we might want to check if we can load more immediately
    },
    async performSearch(query) {
      if (this.loading) return
      this.loading = true
      this.error = null
      
      try {
        // Only request what we need based on the active tab, 
        // or both if it's the first load/All tab
        const uSkip = this.userSkip
        const rSkip = this.reviewSkip
        
        const res = await globalSearch(
            query, 
            uSkip, this.userTake, 
            rSkip, this.reviewTake
        )
        
        // Handle common API response wrappers (success/message/data)
        const responseData = res.data || res
        const data = responseData.data || responseData
        
        const newUsers = data.users || data.Users || []
        const newPosts = data.reviews || data.Reviews || []
        
        this.users = [...this.users, ...newUsers]
        this.posts = [...this.posts, ...newPosts]
        
        this.totalUsers = data.totalUsers || data.TotalUsers || 0
        this.totalPosts = data.totalReviews || data.TotalReviews || 0
        
        this.hasMoreUsers = this.users.length < this.totalUsers
        this.hasMorePosts = this.posts.length < this.totalPosts
        
        this.isFirstLoad = false
      } catch (err) {
        this.error = 'Failed to fetch search results'
        console.error(err)
      } finally {
        this.loading = false
      }
    },
    handleScroll() {
      if (this.loading || !this.isSearchMode) return

      const scrollHeight = document.documentElement.scrollHeight
      const scrollTop = document.documentElement.scrollTop
      const clientHeight = document.documentElement.clientHeight

      // Triggers when 300px from bottom
      if (scrollTop + clientHeight >= scrollHeight - 300) {
        // User reached bottom
        this.loadMore()
      }
    },
    loadMore() {
        let shouldLoad = false
        
        if (this.activeTab === 'users' || this.activeTab === 'all') {
            if (this.hasMoreUsers) {
                this.userSkip = this.users.length
                shouldLoad = true
            }
        }
        
        if (this.activeTab === 'posts' || this.activeTab === 'all') {
            if (this.hasMorePosts) {
                this.reviewSkip = this.posts.length
                shouldLoad = true
            }
        }
        
        if (shouldLoad && !this.loading) {
            this.performSearch(this.searchQuery)
        }
    },
    async fetchUser(id) {
      if (this.loading) return
      
      const token = localStorage.getItem('token')
      if (token) {
          try {
              const base64Url = token.split('.')[1]
              const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
              const currentId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id
              if (String(currentId) === String(id)) {
                  this.$router.push('/profile')
                  return
              }
              this.currentUserId = currentId
          } catch(e){}
      }

      this.loading = true
      this.statusLoading = true
      this.error = null
      this.user = null
      this.friendStatus = 'none'
      
      try {
        const [profileSettled, friendsSettled, sentSettled, receivedSettled] = await Promise.allSettled([
          getUserProfile(id),
          getFriendList(0, 100, 2),
          getFriendList(0, 100, 1),
          getIncomingFriendList(0, 100)
        ])
        
        if (profileSettled.status === 'fulfilled') {
          const profileRes = profileSettled.value
          const profileData = profileRes.data || profileRes
          if (profileData && (profileData.userId || profileData.id)) {
            this.user = profileData
          } else {
            this.error = 'User not found'
            return
          }
        } else {
          this.error = 'User not found'
          return
        }

        const friendsRes = (friendsSettled.status === 'fulfilled') ? (friendsSettled.value.data || friendsSettled.value || []) : []
        const sentRes = (sentSettled.status === 'fulfilled') ? (sentSettled.value.data || sentSettled.value || []) : []
        const receivedRes = (receivedSettled.status === 'fulfilled') ? (receivedSettled.value.data || receivedSettled.value || []) : []

        if (friendsRes.some(f => (String(f.senderId || f.SenderId) === String(id)) || (String(f.receiverId || f.ReceiverId) === String(id)))) {
            this.friendStatus = 'friends'
        } else if (sentRes.some(f => String(f.receiverId || f.ReceiverId) === String(id))) {
            this.friendStatus = 'sent'
        } else if (receivedRes.some(f => String(f.senderId || f.SenderId) === String(id))) {
            this.friendStatus = 'received'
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
            const id = this.user.userId || this.user.id
            if (action === 'add') {
                await sendFriendRequest(id)
                this.friendStatus = 'sent'
            } else if (action === 'unfriend') {
                const confirmed = await store.showConfirm('Are you sure you want to unfriend this user?', 'Unfriend')
                if (confirmed) {
                    await unfriendUser(id)
                    this.friendStatus = 'none'
                }
            } else if (action === 'accept') {
                await setFriendStatus(id, 2)
                this.friendStatus = 'friends'
            } else if (action === 'cancel' || action === 'reject') {
                await setFriendStatus(id, 0)
                this.friendStatus = 'none'
            }
        } catch (err) {
            store.addNotification('Failed to perform action.', 'error')
        } finally {
            this.statusLoading = false
        }
    },
    getFullName(u) {
      if (!u) return ''
      const first = (u.firstName || u.FirstName || '').trim()
      const last = (u.lastName || u.LastName || '').trim()
      // "show firstname+lastname - không có 1 trong 2 thì mới show username"
      // If either is missing, show username
      if (first && last) {
          return `${first} ${last}`
      }
      return u.username || u.Username || 'Unknown'
    },
    getAvatarUrl(userId, avatarPath) {
        return getAvatar(userId, avatarPath)
    },
    formatDate(dateString) {
      if (!dateString) return 'Not specified'
      return new Date(dateString).toLocaleDateString()
    },
    getGender(genderCode) {
        const genders = { 1: 'Male', 2: 'Female' }
        return genders[genderCode] || 'Other/Unspecified'
    },
    getMaritalStatus(code) {
        const statuses = { 1: 'Single', 2: 'Married' }
        return statuses[code] || 'Not specified'
    },
    handleMessage() {
        if (this.user) this.handleMessageForUser(this.user)
    },
    handleMessageForUser(u) {
      if (!u) return
      const userId = u.userId || u.UserId || u.id
      this.openChat({
          id: userId,
          name: this.getFullName(u),
          img: getAvatar(userId, u.avatar || u.Avatar),
          role: 'User',
          statusClass: 'status-online'
      })
    },
    zoomAvatar() {
        if (this.user) {
            const url = this.getAvatarUrl(this.user.userId || this.user.id, this.user.avatar)
            store.showLightbox(url)
        }
    },
    goToProfile(id) {
      this.$router.push('/search-result/' + id)
    },
    resetSearchState() {
        this.resetSearch()
        this.performSearch(this.searchQuery)
    }
  }
}
</script>

<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css');

.search-page-container {
    background: #fcfdfe;
    min-height: 100vh;
    transition: background-color 0.3s ease;
}

body.dark-mode .search-page-container {
    background: #14141e;
}

/* Minimal Header Style */
.search-minimal-header {
    border-bottom: 1px solid #f1f5f9;
    padding-bottom: 1.5rem;
}

body.dark-mode .search-minimal-header {
    border-bottom-color: #2e2e42;
}

.search-minimal-header h1 {
    color: #1e293b;
    letter-spacing: -0.02em;
}

body.dark-mode .search-minimal-header h1 {
    color: #f1f5f9;
}

.text-gradient-premium {
    background: linear-gradient(135deg, #0ea5e9 0%, #3b82f6 50%, #2563eb 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-size: 200% auto;
    animation: gradient-flow 5s ease infinite;
}

@keyframes gradient-flow {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
}

/* Redesigned Pill Tabs */
.pill-tabs-wrapper {
    position: sticky;
    top: 85px;
    z-index: 100;
}

.pill-tabs {
    background: white;
    padding: 8px;
    border-radius: 40px;
    display: inline-flex;
    gap: 8px;
    box-shadow: 0 15px 35px rgba(0,0,0,0.05);
    border: 1px solid #f1f5f9;
}

body.dark-mode .pill-tabs {
    background: #1c1c2d;
    border-color: #2e2e42;
    box-shadow: 0 15px 35px rgba(0,0,0,0.2);
}

.pill-tab {
    border: none;
    background: transparent;
    padding: 12px 24px;
    border-radius: 35px;
    font-size: 14px;
    font-weight: 700;
    color: #64748b;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
}

body.dark-mode .pill-tab {
    color: #94a3b8;
}

.pill-tab:hover {
    color: #0ea5e9;
    background: rgba(14, 165, 233, 0.05);
}

.pill-tab.active {
    background: rgba(14, 165, 233, 0.15);
    color: #0ea5e9;
    box-shadow: none;
    border: 1px solid rgba(14, 165, 233, 0.3);
}

body.dark-mode .pill-tab.active {
    background: rgba(14, 165, 233, 0.2);
    color: #0ea5e9;
    border-color: rgba(14, 165, 233, 0.4);
}

.badge-count {
    background: rgba(255, 255, 255, 0.2);
    color: inherit;
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 10px;
    margin-left: 10px;
}

.pill-tab.active .badge-count {
    background: rgba(255, 255, 255, 0.25);
}

/* Section Indicators */
.section-indicator-premium {
    width: 8px;
    height: 32px;
    border-radius: 10px;
}

.gradient-blue { background: linear-gradient(to bottom, #0ea5e9, #3b82f6); }
.gradient-warning { background: linear-gradient(to bottom, #f59e0b, #fbbf24); }

.fw-black { font-weight: 900; }

/* Premium User Card */
.user-card-premium {
    background: white;
    border-radius: 32px;
    border: 1px solid #f1f5f9;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

body.dark-mode .user-card-premium {
    background: #1c1c2d;
    border-color: #2e2e42;
}

.user-card-premium:hover {
    transform: translateY(-8px);
    box-shadow: 0 25px 40px -15px rgba(0,0,0,0.08);
    border-color: #0ea5e9;
}

body.dark-mode .user-card-premium:hover {
    box-shadow: 0 25px 40px -15px rgba(0,0,0,0.3);
}

.avatar-wrapper-premium {
    width: 100px;
    height: 100px;
    position: relative;
}

.avatar-wrapper-premium img {
    width: 100px;
    height: 100px;
    object-fit: cover;
    border: 4px solid #fff;
    box-shadow: 0 8px 20px rgba(0,0,0,0.06);
    cursor: pointer;
}

body.dark-mode .avatar-wrapper-premium img {
    border-color: #1c1c2d;
}

.status-ring {
    position: absolute;
    bottom: 5px;
    right: 5px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
}

.btn-primary-premium {
    background: #0ea5e9;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 16px;
    font-weight: 700;
    font-size: 14px;
    transition: all 0.3s ease;
}

.btn-primary-premium:hover {
    background: #0284c7;
    box-shadow: 0 8px 20px rgba(14, 165, 233, 0.3);
    transform: translateY(-1px);
}

.btn-soft-secondary-premium {
    background: #f1f5f9;
    color: #64748b;
    border: none;
    padding: 10px 20px;
    border-radius: 16px;
    transition: all 0.3s ease;
}

body.dark-mode .btn-soft-secondary-premium {
    background: #2e2e42;
    color: #94a3b8;
}

.btn-soft-secondary-premium:hover {
    background: #e2e8f0;
    color: #1e293b;
}

body.dark-mode .btn-soft-secondary-premium:hover {
    background: #3e3e5a;
    color: #f1f5f9;
}

.icon-btn {
    width: 44px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
}

/* Empty States */
.empty-state-search {
    text-align: center;
    background: white;
    border-radius: 32px;
    border: 2px dashed #e2e8f0;
}

body.dark-mode .empty-state-search {
    background: #1c1c2d;
    border-color: #2e2e42;
}

.empty-icon-wrapper {
    width: 80px;
    height: 80px;
    background: rgba(14, 165, 233, 0.08);
    color: #0ea5e9;
    border-radius: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    margin: 0 auto;
}

.empty-icon-wrapper.color-warning {
    background: rgba(245, 158, 11, 0.08);
    color: #f59e0b;
}

/* Discovery Loader */
.discovery-loader {
    display: inline-flex;
    align-items: center;
    background: white;
    padding: 12px 24px;
    border-radius: 40px;
    box-shadow: 0 8px 20px rgba(0,0,0,0.04);
}

body.dark-mode .discovery-loader {
    background: #1c1c2d;
    box-shadow: 0 8px 20px rgba(0,0,0,0.2);
}

.pulse-loader {
    width: 12px;
    height: 12px;
    background: #0ea5e9;
    border-radius: 50%;
    animation: pulse-mini 1.5s infinite;
}

@keyframes pulse-mini {
    0% { transform: scale(0.8); opacity: 0.5; }
    50% { transform: scale(1.2); opacity: 1; }
    100% { transform: scale(0.8); opacity: 0.5; }
}

/* Skeleton Loading */
.skeleton-card-premium {
    height: 240px;
    background: linear-gradient(90deg, #f8fafc 25%, #f1f5f9 50%, #f8fafc 75%);
    background-size: 200% 100%;
    animation: skeleton-wave 1.5s infinite linear;
    border-radius: 32px;
}

body.dark-mode .skeleton-card-premium {
    background: linear-gradient(90deg, #1c1c2d 25%, #2e2e42 50%, #1c1c2d 75%);
    background-size: 200% 100%;
}

@keyframes skeleton-wave {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}

/* Final Empty State */
.no-results-final {
    max-width: 600px;
    margin: 0 auto;
}

.no-results-content {
    background: white;
    border-radius: 40px;
    box-shadow: 0 30px 60px rgba(0,0,0,0.05);
}

body.dark-mode .no-results-content {
    background: #1c1c2d;
    box-shadow: 0 30px 60px rgba(0,0,0,0.3);
}

.ghost-icon {
    font-size: 80px;
    color: #e2e8f0;
    animation: ghost-float 3s ease-in-out infinite;
}

body.dark-mode .ghost-icon {
    color: #2e2e42;
}

@keyframes ghost-float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-20px); }
}

.btn-gradient-primary-lg {
    background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%);
    color: white;
    padding: 16px 32px;
    border-radius: 20px;
    font-weight: 800;
    border: none;
    transition: all 0.3s ease;
}

.btn-gradient-primary-lg:hover {
    box-shadow: 0 12px 25px rgba(37, 99, 235, 0.3);
    transform: scale(1.02);
}

.btn-outline-premium-lg {
    background: transparent;
    border: 2px solid #e2e8f0;
    color: #64748b;
    padding: 16px 32px;
    border-radius: 20px;
    font-weight: 800;
    transition: all 0.3s ease;
}

body.dark-mode .btn-outline-premium-lg {
    border-color: #2e2e42;
    color: #94a3b8;
}

.btn-outline-premium-lg:hover {
    border-color: #0ea5e9;
    color: #0ea5e9;
}

/* Mobile Adjustments */
@media (max-width: 991px) {
    .pill-tabs-wrapper {
        top: 70px;
    }
    .pill-tab {
        padding: 10px 16px;
        font-size: 13px;
    }
}

/* Rounded Post Items */
.search-content :deep(.card) {
    border-radius: 32px !important;
    overflow: hidden;
    border: 1px solid #f1f5f9 !important;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    background: white;
}

body.dark-mode .search-content :deep(.card) {
    background: #1c1c2d !important;
    border-color: #2e2e42 !important;
}

.search-content :deep(.card:hover) {
    transform: translateY(-8px);
    box-shadow: 0 25px 40px -15px rgba(0,0,0,0.08) !important;
    border-color: #0ea5e9 !important;
}

body.dark-mode .search-content :deep(.card:hover) {
    box-shadow: 0 25px 40px -15px rgba(0,0,0,0.3) !important;
}
</style>
