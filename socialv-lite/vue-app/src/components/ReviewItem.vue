<template>
  <div class="card card-block card-stretch card-height">
    <div class="card-body">
      <div class="user-post-data">
        <div class="d-flex justify-content-between">
          <div class="me-3">
            <a href="javascript:void(0);" @click="navigateToProfile">
                <img class="rounded-circle img-fluid" :src="getAvatar(review.OwnerID, authorAvatar)" alt="" style="width: 50px; height: 50px; min-width: 50px; object-fit: cover;">
            </a>
          </div>
          <div class="w-100">
            <div class="d-flex justify-content-between">
              <div>
                <h5 class="mb-0 d-inline-block">
                    <a href="javascript:void(0);" @click="navigateToProfile" class="text-body">{{ authorName || 'Unknown User' }}</a>
                </h5>
                <span class="mb-0 d-inline-block text-secondary ms-1">reviewed</span>
                <p class="mb-0 text-primary">{{ formatTime(review.CreatedAt) }}</p>
              </div>
              <div class="card-post-toolbar">
                <div class="dropdown">
                  <span class="dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" role="button">
                    <i class="ri-more-fill"></i>
                  </span>
                  <div class="dropdown-menu m-0 p-0">
                    <a class="dropdown-item p-3" href="#">
                      <div class="d-flex align-items-top">
                        <div class="h4"><i class="ri-save-line"></i></div>
                        <div class="data ms-2">
                          <h6>Save Post</h6>
                          <p class="mb-0">Add this to your saved items</p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Product Info Section -->
      <div class="mt-3 p-3 bg-light rounded relative">
        <div class="d-flex justify-content-between align-items-center mb-2">
             <div>
                <h5 class="mb-0 text-primary">{{ review.ProductName }}</h5>
                <div class="d-flex align-items-center mt-1">
                    <i v-for="n in 5" :key="n" 
                       :class="['ri-star-fill font-size-18', n <= review.Rating ? 'text-warning' : 'text-secondary opacity-50']">
                    </i>
                    <span class="ms-2 text-dark fw-bold">({{ review.Rating }}/5)</span>
                </div>
             </div>
             <span class="badge bg-success font-size-16 rounded-pill px-3 py-2">${{ review.Price || review.price || 0 }}</span>
        </div>
      </div>

      <div class="mt-3">
        <p class="font-size-16">{{ review.ReviewText }}</p>
      </div>

      <!-- Images Grid -->
      <div v-if="images.length" class="user-post mt-3">
        <div v-if="images.length > 1" class="d-grid grid-rows-2 grid-flow-col gap-2">
          <div :class="images.length === 2 ? 'col-6' : 'row-span-2 row-span-md-1'" v-for="(img, index) in images.slice(0, 3)" :key="index">
            <img :src="getValues(img)" @error="handleImageError" alt="post-image" class="img-fluid rounded w-100 h-100 object-cover" style="min-height: 200px; object-fit: cover;">
          </div>
        </div>
        <div v-else>
           <img :src="getValues(images[0])" @error="handleImageError" alt="post-image" class="img-fluid rounded w-100">
        </div>
      </div>

      <!-- Footer Section -->
      <div class="comment-area mt-3">
        <div class="d-flex justify-content-between align-items-center flex-wrap">
          <div class="d-flex align-items-center">
             <div class="like-block position-relative d-flex align-items-center me-3">
                <div class="d-flex align-items-center">
                    <span class="avatar-30 rounded-circle bg-primary d-flex align-items-center justify-content-center text-white">
                        <i class="ri-thumb-up-fill font-size-14"></i>
                    </span>
                    <span class="ms-2">140 Likes</span>
                </div>
             </div>
             <div class="comment-block d-flex align-items-center" @click="openCommentModal" title="Click to view comments" style="cursor: pointer; user-select: none;">
                <span class="ms-2">{{ totalComments > 0 ? totalComments : '' }} Comment{{ totalComments > 1 ? 's' : '' }}</span>
             </div>
          </div>
          <div class="share-block d-flex align-items-center feather-icon">
            <a href="javascript:void();" class="d-flex align-items-center text-body">
              <i class="ri-share-line font-size-18"></i>
              <span class="ms-1">99 Share</span>
            </a>
          </div>
        </div>
        
        <hr class="my-3">

        <!-- Comment Input -->
        <form class="comment-text d-flex align-items-center" action="javascript:void(0);">
          <div class="input-group">
             <input type="text" class="form-control rounded-pill bg-soft-primary border-0" placeholder="Enter Your Comment">
             <div class="input-group-append d-flex align-items-center position-absolute end-0 top-50 translate-middle-y me-3" style="z-index: 5;">
                <a href="javascript:void();" class="me-2 text-secondary"><i class="ri-link"></i></a>
                <a href="javascript:void();" class="me-2 text-secondary"><i class="ri-user-smile-line"></i></a>
                <a href="javascript:void();" class="text-secondary"><i class="ri-camera-line"></i></a>
             </div>
          </div>
        </form>
      </div>
    </div>

    <!-- Comment Modal -->
    <div v-if="showModal" class="modal fade show d-block" style="background: rgba(0,0,0,0.5);" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Comments</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body" @scroll="handleCommentScroll">
            <ul class="list-inline m-0 p-0">
                <CommentItem v-for="comment in comments" :key="comment.commentId || comment.id" :comment="comment" />
            </ul>
             <div v-if="loadingComments" class="text-center py-2">
                 <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
             </div>
             <div v-if="!hasMoreComments && comments.length > 0" class="text-center py-2 text-secondary font-size-12">
                 No more comments
             </div>
             <div v-if="!loadingComments && comments.length === 0" class="text-center py-3 text-secondary">
                 No comments yet.
             </div>
          </div>
          <div class="modal-footer p-2">
             <div class="d-flex w-100 align-items-center">
                 <input type="text" class="form-control rounded-pill border-0 bg-soft-primary" placeholder="Write a comment...">
                 <button class="btn btn-primary rounded-pill ms-2 px-3"><i class="ri-send-plane-fill"></i></button>
             </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getUserProfile } from '../api/auth'
import { getListCommentByReviewID } from '../api/comment'
import { getAvatar } from '../utils/avatar'
import CommentItem from './CommentItem.vue'

export default {
  name: 'ReviewItem',
  components: { CommentItem },
  props: {
    review: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      authorName: '',
      authorAvatar: null,
      showModal: false,
      comments: [],
      skipComments: 0,
      takeComments: 20,
      hasMoreComments: true,
      loadingComments: false,
      totalComments: 0
    }
  },
  async mounted() {
    console.log('ReviewItem mounted. Review:', this.review)
    // Check local data first
    const localAvatar = this.review.userAvatar || this.review.UserAvatar || this.review.avatar || this.review.Avatar || this.review.ownerAvatar || this.review.OwnerAvatar
    const localName = this.review.userName || this.review.UserName || this.review.authorName || this.review.AuthorName
    
    if (localAvatar) this.authorAvatar = localAvatar
    if (localName) this.authorName = localName

    // Fetch profile if missing or to ensure freshness (optional, but good if local is stale)
    // Only fetch if we really need it or if we suspect local data is partial
    if ((!this.authorAvatar || !this.authorName) && this.review.OwnerID) {
        try {
            // OwnerID is the userid of the poster
            const user = await getUserProfile(this.review.OwnerID)
            
            if (user) {
                // Adjust based on actual API response structure for User
                const userData = user.data || user
                
                this.authorName = (userData.firstName && userData.lastName) 
                    ? `${userData.firstName} ${userData.lastName}` 
                    : (userData.username || userData.Username || 'Unknown')
                
                this.authorAvatar = userData.avatar || userData.Avatar
            }
        } catch (e) {
            console.error('Failed to fetch reviewer profile', e)
        }
    }
    // Load comment count immediately
    this.loadComments()
  },
  computed: {
    images() {
      const imgs = []
      if (this.review.ProductImage1) imgs.push(this.review.ProductImage1)
      if (this.review.ProductImage2) imgs.push(this.review.ProductImage2)
      if (this.review.ProductImage3) imgs.push(this.review.ProductImage3)
      if (this.review.ProductImage4) imgs.push(this.review.ProductImage4)
      if (this.review.ProductImage5) imgs.push(this.review.ProductImage5)
      return imgs
    }
  },
  methods: {
    getAvatar,
    formatTime(timestamp) {
        if (!timestamp) return ''
        const date = new Date(timestamp)
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    getValues(img) {
        if (!img) return ''
        if (img.startsWith('http')) return img
        if (img.includes('img5.jpg')) return '/assets/images/page-img/50.jpg' // Placeholder map
        if (img.includes('img20.jpg')) return '/assets/images/page-img/51.jpg' // Placeholder map
        return `/assets/images/page-img/${img}`
    },
    handleImageError(e) {
        e.target.src = '/assets/images/small/img-1.jpg'
    },
    openCommentModal() {
        this.showModal = true
        this.resetComments()
        this.loadComments()
        document.body.style.overflow = 'hidden'
    },
    closeModal() {
        this.showModal = false
        document.body.style.overflow = ''
    },
    resetComments() {
        this.comments = []
        this.skipComments = 0
        this.hasMoreComments = true
    },
    async loadComments() {
        if (this.loadingComments || !this.hasMoreComments) return
        
        try {
            this.loadingComments = true
            const res = await getListCommentByReviewID(this.review.ReviewId, this.skipComments, this.takeComments)
            if (res && res.success) {
                let newComments = []
                // Check if response has total field directly or nested
                if (res.total !== undefined) {
                     this.totalComments = res.total
                     newComments = res.data || []
                } else if (res.data && res.data.total !== undefined) {
                     this.totalComments = res.data.total
                     newComments = res.data.data || res.data || []
                } else if (res.data && Array.isArray(res.data)) {
                    newComments = res.data
                }
                
                if (newComments.length > 0) {
                     this.comments = [...this.comments, ...newComments]
                     this.skipComments += newComments.length
                }
                
                if (newComments.length < this.takeComments) {
                    this.hasMoreComments = false
                }
            } else {
                this.hasMoreComments = false
            }
        } catch (e) {
            console.error('Failed to load comments', e)
            this.hasMoreComments = false
        } finally {
            this.loadingComments = false
        }
    },
    handleCommentScroll(e) {
        const { scrollTop, clientHeight, scrollHeight } = e.target
        if (scrollTop + clientHeight >= scrollHeight - 50) {
            this.loadComments()
        }
    },
    navigateToProfile() {
        if (this.review.OwnerID) {
            this.$router.push('/search-result/' + this.review.OwnerID)
        }
    }
  }
}
</script>
