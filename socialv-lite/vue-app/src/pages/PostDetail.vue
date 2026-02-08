<template>
  <div class="container py-2">
      <div class="row justify-content-center">
        <div class="col-lg-12">
          <div v-if="loading" class="text-center p-5">
             <div class="spinner-border text-primary" role="status"></div>
          </div>
          <div v-else-if="review">
              <ReviewItem :review="review" :is-detail-view="true" @delete="handleDelete" />
          </div>
          <div v-else class="text-center p-5">
              <h3>Post not found or deleted</h3>
              <router-link to="/" class="btn btn-primary mt-3">Go Home</router-link>
          </div>
        </div>
      </div>
  </div>
</template>

<script>
import ReviewItem from '../components/ReviewItem.vue'
import { getReviewById } from '../api/review'

export default {
    name: 'PostDetail',
    components: { ReviewItem },
    data() {
        return {
            review: null,
            loading: true
        }
    },
    async mounted() {
        this.fetchPost()
    },
    watch: {
        '$route.params.id': {
            handler: function(newId) {
                if (newId) {
                    this.fetchPost()
                }
            },
            immediate: false
        }
    },
    methods: {
        async fetchPost() {
            const id = this.$route.params.id
            if (!id) return
            
            // Ensure we start at top when navigating to a post
            window.scrollTo(0, 0)

            console.log('PostDetail: fetchPost starting for id:', id)
            // window.alert(`POST_DETAIL_FETCH: ${id}`)

            this.loading = true
            this.review = null 

            try {
                const res = await getReviewById(id)
                console.log('PostDetail: API response:', res)
                
                if (res && res.success && res.data) {
                    this.review = res.data
                } else if (res && (res.ReviewId || res.reviewId)) {
                     this.review = res
                } else {
                     this.review = res
                }
                
                if (!this.review) {
                    // window.alert('POST_DETAIL: Review is null')
                }
            } catch (e) {
                console.error('Failed to load post', e)
                // window.alert(`POST_DETAIL_ERROR: ${e.message}`)
            } finally {
                this.loading = false
            }
        },
        handleDelete() {
            this.$router.go(-1)
        }
    }
}
</script>
