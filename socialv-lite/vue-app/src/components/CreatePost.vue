<template>
  <div class="card card-block card-stretch card-height">
    <div class="card-header d-flex justify-content-between">
      <div class="header-title">
        <h4 class="card-title">Create Post</h4>
      </div>
    </div>
    <div class="card-body">
      <div class="d-flex align-items-center">
        <div class="user-img">
          <img :src="userImg" alt="userimg" class="avatar-60">
        </div>
        <form class="post-text ms-3 w-100" data-bs-toggle="modal" data-bs-target="#post-modal" action="javascript:void();">
          <input type="text" class="form-control rounded" placeholder="Write something here..." style="border:none;">
        </form>
      </div>
    </div>

    <div class="modal fade" id="post-modal" tabindex="-1" aria-labelledby="post-modalLabel" aria-hidden="true">
      <div class="modal-dialog modal-fullscreen-sm-down">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="post-modalLabel">Create Post</h5>
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal"><i class="ri-close-fill"></i></button>
          </div>
          <div class="modal-body">
            <div class="d-flex align-items-center mb-3">
              <div class="user-img">
                <img :src="userImg" alt="userimg" class="avatar-60 rounded-circle img-fluid">
              </div>
              <div class="ms-3 w-100">
                  <h5 class="mb-1">Create Review</h5>
                  <!-- Star Rating -->
                  <div class="d-flex align-items-center">
                    <i v-for="star in 5" :key="star" 
                       class="ri-star-fill font-size-24 cursor-pointer"
                       :class="star <= rating ? 'text-warning' : 'text-secondary opacity-50'"
                       @click="setRating(star)"></i>
                  </div>
              </div>
            </div>

            <form class="post-text" @submit.prevent="submitPost">
                <!-- Product Info -->
                <div class="row mb-3">
                    <div class="col-8">
                        <input type="text" class="form-control rounded bg-soft-primary border-0" 
                               v-model="productName" placeholder="Product Name (e.g. Jacket)">
                    </div>
                    <div class="col-4">
                        <input type="number" class="form-control rounded bg-soft-primary border-0" 
                               v-model="price" placeholder="Price">
                    </div>
                </div>

                <!-- Review Text -->
                <textarea class="form-control rounded mb-3 border-0" style="background: #f0f2f5; min-height: 100px;"
                          v-model="postText" placeholder="What's your detailed opinion?"></textarea>
                
                  <!-- Image Preview -->
                <div v-if="imagePreviews.length > 0" class="d-flex gap-2 mb-3 overflow-auto pb-2" style="white-space: nowrap;">
                    <div v-for="(img, index) in imagePreviews" :key="index" class="position-relative flex-shrink-0">
                        <img :src="img" class="rounded border" style="width: 80px; height: 80px; object-fit: cover;">
                        <button type="button" class="btn btn-sm btn-danger rounded-circle position-absolute p-0 d-flex align-items-center justify-content-center" 
                                style="top: -5px; right: -5px; width: 20px; height: 20px; font-size: 12px;"
                                @click="removeImage(index)">×</button>
                    </div>
                </div>
                
                <hr>
                
                <!-- Options / Add Photos (Only Photo/Video remains) -->
                <div class="mb-3">
                  <div class="bg-soft-primary rounded p-3 pointer d-flex align-items-center justify-content-center" 
                       @click="handleOptionClick({action: 'photo'})">
                      <img :src="smallImg('07.png')" alt="icon" class="img-fluid me-2" style="height: 20px;">
                      <span class="fw-bold text-primary">Add Photos / Videos</span>
                  </div>
                </div>

                <!-- Hidden File Input -->
                <input type="file" ref="fileInput" class="d-none" multiple accept="image/*" @change="handleFileSelect">

                <!-- Link Preview Card during Creation (More Compact) -->
                <div v-if="linkMetadata" class="mb-2 position-relative border rounded overflow-hidden shadow-sm bg-white" style="max-width: 100%; border-color: rgba(0,0,0,0.1) !important;">
                    <div class="row g-0">
                        <div v-if="linkMetadata.image" class="col-3">
                            <img :src="linkMetadata.image" class="w-100 h-100 object-cover" style="min-height: 60px; max-height: 80px;">
                        </div>
                        <div :class="linkMetadata.image ? 'col-9' : 'col-12'">
                            <div class="p-2 d-flex flex-column justify-content-center h-100 bg-soft-light">
                                <button type="button" class="btn btn-sm btn-icon btn-dark opacity-75 position-absolute top-0 end-0 m-1 rounded-circle" 
                                        @click="linkMetadata = null" 
                                        style="width: 20px; height: 20px; z-index: 5;">
                                    <i class="ri-close-line font-size-12"></i>
                                </button>
                                
                                <div class="pe-3">
                                    <div class="mb-0 text-secondary font-size-10 fw-bold letter-spacing-1">{{ linkMetadata.publisher }}</div>
                                    <h6 class="mb-0 text-dark fw-bold text-truncate-1 font-size-12 line-height-1-2">{{ linkMetadata.title }}</h6>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <button type="submit" class="btn btn-primary d-block w-100 mt-2" :disabled="isSubmitting">
                    {{ isSubmitting ? 'Posting...' : 'Post' }}
                </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'
import { createAReview, createAProductReview } from '../api/review'

export default {
  name: 'CreatePost',
  data() {
    return {
      userImg: '/assets/images/user/1.jpg',
      // Review Form Data
      postText: '',
      productName: '',
      price: '',
      rating: 0,
      selectedFiles: [],
      imagePreviews: [],
      isSubmitting: false,
      linkMetadata: null,
      isFetchingMetadata: false
    }
  },
  watch: {
    postText(newVal) {
        this.debouncedCheckLink(newVal)
    }
  },
  mounted() {
    this.fetchCurrentUser()
  },
  methods: {
    async fetchCurrentUser() {
        const token = localStorage.getItem('token')
        if (!token) return
        try {
            const base64Url = token.split('.')[1]
            const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
            const userId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId
            if (userId) {
                const res = await getUserProfile(userId)
                const data = res.data || res
                if (data && (data.userId || data.id)) {
                    this.userImg = getAvatar(data.userId || data.id, data.avatar)
                }
            }
        } catch (e) {
            console.error('CreatePost: Failed to fetch user profile:', e)
        }
    },
    smallImg(name) {
      return `/assets/images/small/${name}`;
    },
    handleOptionClick(opt) {
        if (opt.action === 'photo') {
            this.$refs.fileInput.click()
        }
    },
    handleFileSelect(event) {
        const files = Array.from(event.target.files)
        if (this.selectedFiles.length + files.length > 5) {
            alert('You can only upload a maximum of 5 images.')
            return
        }

        files.forEach(file => {
            this.selectedFiles.push(file)
            this.imagePreviews.push(URL.createObjectURL(file))
        })
    },
    debouncedCheckLink(text) {
        clearTimeout(this.linkTimer)
        this.linkTimer = setTimeout(() => {
            const urlRegex = /(https?:\/\/[^\s]+)/
            const match = text.match(urlRegex)
            if (match) {
                if (!this.linkMetadata || this.linkMetadata.url !== match[0]) {
                    this.fetchLinkMetadata(match[0])
                }
            } else {
                this.linkMetadata = null
            }
        }, 1000)
    },
    async fetchLinkMetadata(url) {
        if (this.isFetchingMetadata) return
        this.isFetchingMetadata = true
        try {
            const response = await fetch(`https://api.microlink.io?url=${encodeURIComponent(url)}`)
            const data = await response.json()
            if (data && data.status === 'success') {
                this.linkMetadata = {
                    url: url,
                    title: data.data.title,
                    description: data.data.description,
                    image: data.data.image?.url || data.data.logo?.url,
                    publisher: data.data.publisher || new URL(url).hostname.replace('www.', '').toUpperCase()
                }
            }
        } catch (e) {
            console.error('Failed to fetch link metadata', e)
        } finally {
            this.isFetchingMetadata = false
        }
    },
    removeImage(index) {
        this.selectedFiles.splice(index, 1)
        this.imagePreviews.splice(index, 1) // URL.revokeObjectURL could be used here for cleanup
    },
    setRating(star) {
        this.rating = star
    },
    async submitPost() {
        if (!this.rating) {
            alert('Please select a rating.')
            return
        }
        if (!this.postText.trim()) {
            alert('Please write a review.')
            return
        }
        if (!this.productName.trim()) {
             alert('Please enter a product name.')
             return
        }

        this.isSubmitting = true
        try {
            // Step 1: Create Review
            const reviewPayload = {
                rating: this.rating,
                reviewText: this.postText
            }
            const reviewRes = await createAReview(reviewPayload)
            
            // Handle various response structures
            // reviewRes might be the object containing data, or it might be valid but missing ID if failed
            if (reviewRes) {
                 const reviewId = reviewRes.reviewId || reviewRes.ReviewId || (reviewRes.data && (reviewRes.data.reviewId || reviewRes.data.ReviewId))
                 
                 if (reviewId) {
                     // Step 2: Create Product Review
                     const formData = new FormData()
                     formData.append('ReviewId', reviewId)
                     formData.append('ProductName', this.productName)
                     formData.append('Price', this.price || 0)
                     
                     this.selectedFiles.forEach(file => {
                         formData.append('Files', file)
                     })
                     
                     await createAProductReview(formData)
                     
                     // Success
                     alert('Review posted successfully!')
                     this.resetForm()
                     // Close modal
                     const modalBtn = document.querySelector('[data-bs-dismiss="modal"]')
                     if (modalBtn) modalBtn.click()
                     
                     // Ideally emit event to refresh list
                     this.$emit('post-created')
                } else {
                    alert('Failed to create review: No ID returned.')
                }
            } else {
                alert('Failed to create review: No response.')
            }
        } catch (e) {
            console.error('Failed to post review:', e)
            alert('An error occurred while posting.')
        } finally {
            this.isSubmitting = false
        }
    },
    resetForm() {
        this.postText = ''
        this.productName = ''
        this.price = ''
        this.rating = 0
        this.selectedFiles = []
        this.imagePreviews = []
        this.linkMetadata = null
    }
  }
}
</script>

<style scoped>
.object-cover {
    object-fit: cover;
}
.text-truncate-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.letter-spacing-1 {
    letter-spacing: 0.5px;
}
.line-height-1-4 {
    line-height: 1.4;
}
.line-height-1-2 {
    line-height: 1.2;
}
.text-truncate-1 {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: block;
}
</style>
