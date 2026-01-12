<template>
  <div class="container py-4">
    <div class="card">
      <div class="card-body profile-page p-0">
        <div class="profile-header">
          <div class="position-relative">
            <img src="/assets/images/page-img/profile-bg1.jpg" alt="profile-bg" class="rounded img-fluid">
            <ul class="header-nav list-inline d-flex flex-wrap justify-end p-0 m-0">
              <li v-if="isMe"><a href="/profile/edit"><i class="ri-pencil-line"></i></a></li>
              <li v-if="isMe"><a href="/account-setting"><i class="ri-settings-4-line"></i></a></li>
              <li v-if="!isMe">
                  <a href="javascript:void(0);" @click="handleMessage" class="d-flex align-items-center bg-primary text-white rounded px-3 py-1">
                      <i class="ri-chat-1-line me-2"></i> Message
                  </a>
              </li>
            </ul>
          </div>
          <div class="user-detail text-center mb-3">
            <div class="profile-img">
              <img :src="getAvatar(user?.userId || user?.id, user?.avatar)" alt="profile-img" class="avatar-130 img-fluid" />
            </div>
            <div class="profile-detail">
              <h3 v-if="user" class="">{{ user.firstName }} {{ user.lastName }}</h3>
              <h3 v-else class="placeholder-glow"><span class="placeholder col-6"></span></h3>
            </div>
          </div>
          <div class="profile-info p-3 d-flex align-items-center justify-content-between position-relative">
            <div class="social-links">
              <ul class="social-data-block d-flex align-items-center justify-content-between list-inline p-0 m-0">
                <li class="text-center pe-3"><a href="#"><img src="/assets/images/icon/08.png" class="img-fluid rounded" alt="facebook"></a></li>
                <li class="text-center pe-3"><a href="#"><img src="/assets/images/icon/09.png" class="img-fluid rounded" alt="Twitter"></a></li>
                <li class="text-center pe-3"><a href="#"><img src="/assets/images/icon/10.png" class="img-fluid rounded" alt="Instagram"></a></li>
                <li class="text-center pe-3"><a href="#"><img src="/assets/images/icon/11.png" class="img-fluid rounded" alt="Google plus"></a></li>
                <li class="text-center pe-3"><a href="#"><img src="/assets/images/icon/12.png" class="img-fluid rounded" alt="You tube"></a></li>
                <li class="text-center md-pe-3 pe-0"><a href="#"><img src="/assets/images/icon/13.png" class="img-fluid rounded" alt="linkedin"></a></li>
              </ul>
            </div>
            <div class="social-info">
              <ul class="social-data-block d-flex align-items-center justify-content-between list-inline p-0 m-0">
                <li class="text-center ps-3"><h6>Posts</h6><p class="mb-0">0</p></li>
                <li class="text-center ps-3"><h6>Followers</h6><p class="mb-0">0</p></li>
                <li class="text-center ps-3"><h6>Friend Count</h6><p class="mb-0">{{ user?.friendCount || 0 }}</p></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-body p-0">
        <div class="user-tabing">
          <ul class="nav nav-pills d-flex align-items-center justify-content-center profile-feed-items p-0 m-0">
            <li class="nav-item col-12 col-sm-3 p-0">
              <a class="nav-link active" href="#pills-timeline-tab" data-bs-toggle="pill" data-bs-target="#timeline" role="button">Timeline</a>
            </li>
            <li class="nav-item col-12 col-sm-3 p-0">
              <a class="nav-link" href="#pills-about-tab" data-bs-toggle="pill" data-bs-target="#about" role="button">About</a>
            </li>
            <li class="nav-item col-12 col-sm-3 p-0">
              <a class="nav-link" href="#pills-friends-tab" data-bs-toggle="pill" data-bs-target="#friends" role="button">Friends</a>
            </li>
            <li class="nav-item col-12 col-sm-3 p-0">
              <a class="nav-link" href="#pills-photos-tab" data-bs-toggle="pill" data-bs-target="#photos" role="button">Photos</a>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="tab-content">
      <div class="tab-pane fade show active" id="timeline" role="tabpanel">
        <div class="card-body p-0">
          <div class="row">
            <div class="col-lg-4">
        <div class="card">
          <div class="card-body">
            <a href="#"><span class="badge badge-pill bg-primary font-weight-normal ms-auto me-1"><i class="ri-star-line"></i></span> 27 Items for yoou</a>
          </div>
        </div>
        <div class="card">
          <div class="card-header d-flex justify-content-between">
            <div class="header-title">
              <h4 class="card-title">Life Event</h4>
            </div>
            <div class="card-header-toolbar d-flex align-items-center"><p class="m-0"><a href="javacsript:void();"> Create </a></p></div>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-sm-12">
                <div class="event-post position-relative">
                  <a href="#"><img src="/assets/images/page-img/07.jpg" alt="gallary-image" class="img-fluid rounded"></a>
                  <div class="job-icon-position">
                    <div class="job-icon bg-primary p-2 d-inline-block rounded-circle"><i class="ri-briefcase-line text-white"></i></div>
                  </div>
                  <div class="card-body text-center p-2">
                    <h5>Started New Job at Apple</h5>
                    <p>January 24, 2019</p>
                  </div>
                </div>
              </div>
              <div class="col-sm-12">
                <div class="event-post position-relative">
                  <a href="#"><img src="/assets/images/page-img/06.jpg" alt="gallary-image" class="img-fluid rounded"></a>
                  <div class="job-icon-position">
                    <div class="job-icon bg-primary p-2 d-inline-block rounded-circle"><i class="ri-briefcase-line text-white"></i></div>
                  </div>
                  <div class="card-body text-center p-2">
                    <h5>Freelance Photographer</h5>
                    <p class="mb-0">January 24, 2019</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header d-flex justify-content-between">
            <div class="header-title">
              <h4 class="card-title">Photos</h4>
            </div>
            <div class="card-header-toolbar d-flex align-items-center">
              <p class="m-0"><a href="javacsript:void();">Add Photo </a></p>
            </div>
          </div>
          <div class="card-body">
            <ul class="profile-img-gallary p-0 m-0 list-unstyled">
              <li><a href="#"><img src="/assets/images/page-img/g1.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g2.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g3.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g4.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g5.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g6.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g7.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g8.jpg" alt="gallary-image" class="img-fluid" /></a></li>
              <li><a href="#"><img src="/assets/images/page-img/g9.jpg" alt="gallary-image" class="img-fluid" /></a></li>
            </ul>
          </div>
        </div>
        <FriendsWidget />
            </div>
            <div class="col-lg-8">
        <CreatePost />
        <FeedItem
          authorName="Bni Cyst"
          authorImg="/assets/images/user/1.jpg"
          actionText="Add New Post"
          time="3 hour ago"
          text=""
          :images="['/assets/images/page-img/p1.jpg']"
          :grid="false"
          :likesCount="140"
          :commentsCount="20"
          :sharesCount="99"
          :comments="[
            { name: 'Monty Carlo', img: '/assets/images/user/1.jpg', text: 'Lorem ipsum dolor sit amet', time: '5 min' },
            { name: 'Paul Molive', img: '/assets/images/user/1.jpg', text: 'Lorem ipsum dolor sit amet', time: '5 min' }
          ]"
        />
        <FeedItem
          authorName="Bni Cyst"
          authorImg="/assets/images/user/1.jpg"
          actionText="Share Anna Mull's Post"
          time="5 hour ago"
          text="Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries,"
          :images="['/assets/images/page-img/p3.jpg']"
          :grid="false"
          :likesCount="140"
          :commentsCount="20"
          :sharesCount="99"
          :comments="[]"
        />
            </div>
          </div>
        </div>
      </div>
      <div class="tab-pane fade" id="about" role="tabpanel">
        <ProfileAbout />
      </div>
      <div class="tab-pane fade" id="friends" role="tabpanel">
        <ProfileFriends />
      </div>
      <div class="tab-pane fade" id="photos" role="tabpanel">
        <ProfilePhotos />
      </div>
    </div>
  </div>
</template>

<script>
import CreatePost from '../components/CreatePost.vue'
import FeedItem from '../components/FeedItem.vue'
import FriendsWidget from '../components/FriendsWidget.vue'
import ProfileAbout from '../components/ProfileAbout.vue'
import ProfileFriends from '../components/ProfileFriends.vue'
import ProfilePhotos from '../components/ProfilePhotos.vue'
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'
import { useRoute } from 'vue-router'
import { inject } from 'vue'

export default {
  name: 'Profile',
  components: {
    CreatePost,
    FeedItem,
    FriendsWidget,
    ProfileAbout,
    ProfileFriends,
    ProfilePhotos
  },
  setup() {
      const openChat = inject('openChat')
      const route = useRoute()
      return { openChat, route }
  },
  data() {
    return {
      user: null,
      loading: false,
      currentUserId: null
    }
  },
  mounted() {
    this.decodeMyId()
    this.fetchProfile()
  },
  watch: {
      '$route.params.userId': function() {
          this.fetchProfile()
      }
  },
  computed: {
      isMe() {
          if (!this.user || !this.currentUserId) return true
          return String(this.user.userId || this.user.id) === String(this.currentUserId)
      }
  },
  methods: {
    decodeMyId() {
        const token = localStorage.getItem('token')
        if (!token) return
        try {
            const base64Url = token.split('.')[1]
            const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
            this.currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId
        } catch (e) {}
    },
    async fetchProfile() {
      // Determine Target ID: Route Param OR Current User
      let targetId = this.route.params.userId
      
      this.loading = true
      try {
          if (!targetId) {
             // Fetch Me (reuse existing logic or fetch by my ID)
             if (!this.currentUserId) this.decodeMyId()
             targetId = this.currentUserId
          }

          if (targetId) {
            const res = await getUserProfile(targetId)
            const data = res.data || res
            if (data && (data.userId || data.id)) {
                this.user = data
            }
          }
      } catch (err) {
        console.error('Profile: Failed to fetch profile:', err)
      } finally {
        this.loading = false
      }
    },
    handleMessage() {
        if (this.user) {
            this.openChat({
                id: this.user.userId || this.user.id,
                name: `${this.user.firstName} ${this.user.lastName}`,
                img: getAvatar(this.user.userId || this.user.id, this.user.avatar),
                role: 'Friend', // Treat as friend for direct chat
                statusClass: 'status-online'
            })
        }
    },
    getAvatar(userId, avatarPath) {
        return getAvatar(userId, avatarPath)
    }
  }
}
</script>
