<template>
  <div class="container py-3 py-md-4 px-0 px-md-4 dashboard-newsfeed">
    <div class="row g-0 g-md-3">
      <!-- Main Feed Column -->
      <div class="col-lg-12 px-0 px-md-2">
        <div class="row g-0 mb-3 mb-md-4">
          <!-- Create Post - Top -->
          <div class="col-12 mb-3 mb-md-4 px-0">
            <CreatePost @post-created="initialLoad" />
          </div>
          <!-- Stories - Below CreatePost, Full Width -->
          <div class="col-12 px-0">
            <Stories />
          </div>
        </div>

        <!-- Newsfeed Posts -->
        <div class="row g-0">
          <div class="col-12 px-0">
            <div v-if="loadingReviews && reviews.length === 0" class="text-center py-3">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
            <div v-for="review in reviews" :key="review.ReviewId">
              <ReviewItem :review="review" @delete="handleReviewDeleted" />
            </div>
            <div v-if="loadingReviews && reviews.length > 0" class="text-center py-3">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import CreatePost from '../components/CreatePost.vue'
import ReviewItem from '../components/ReviewItem.vue'
import Stories from '../components/Stories.vue'
import { getAllListReview } from '../api/review'
import { store } from '../store'

export default {
  name: 'Dashboard',
  components: { CreatePost, ReviewItem, Stories },
  data() {
    return {
      reviews: [],
      loadingReviews: false,
      skip: 0,
      take: 5,
      hasMore: true,
      store
    }
  },
  watch: {
    'store.newsfeedRefreshKey'() {
        this.initialLoad()
    }
  },
  async mounted() {
    this.initialLoad()
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    async initialLoad() {
        try {
            this.loadingReviews = true
            this.reviews = [] // Clear immediately for visual feedback
            this.skip = 0
            this.hasMore = true
            window.scrollTo(0, 0)
            const res = await getAllListReview(this.skip, this.take)
            if (res.success && res.data) {
                // Sort by CreatedAt desc to ensure correct order
                res.data.sort((a, b) => new Date(b.CreatedAt || b.created_at) - new Date(a.CreatedAt || a.created_at))
                this.reviews = res.data
                if (res.data.length < this.take) {
                    this.hasMore = false
                }
                this.skip = res.data.length
            }
        } catch (e) {
            console.error('Failed to load reviews', e)
        } finally {
            this.loadingReviews = false
        }
    },
    async loadMoreReviews() {
        if (this.loadingReviews || !this.hasMore) return
        
        try {
            this.loadingReviews = true
            const res = await getAllListReview(this.skip, this.take)
            if (res.success && res.data) {
                const newReviews = res.data
                if (newReviews.length > 0) {
                    // Filter duplicates if necessary, though skip should handle it
                    // Filter duplicates if necessary, though skip should handle it
                    const combined = [...this.reviews, ...newReviews]
                    // Re-sort entire list to be safe
                    combined.sort((a, b) => new Date(b.CreatedAt || b.created_at) - new Date(a.CreatedAt || a.created_at))
                    this.reviews = combined
                    this.skip += newReviews.length
                }
                
                if (newReviews.length < this.take) {
                    this.hasMore = false
                }
            }
        } catch (e) {
            console.error('Failed to load more reviews', e)
        } finally {
            this.loadingReviews = false
        }
    },
    handleScroll() {
        if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 500) {
            this.loadMoreReviews()
        }
    },
    handleReviewDeleted(reviewId) {
        this.reviews = this.reviews.filter(r => r.ReviewId !== reviewId)
    }
  }
}
</script>
