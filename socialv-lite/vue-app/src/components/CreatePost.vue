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
          <input type="text" class="form-control rounded" placeholder="What's on your mind?" style="border:none;">
        </form>
      </div>
    </div>

    <div class="modal fade" id="post-modal" tabindex="-1" aria-labelledby="post-modalLabel" aria-hidden="true">
      <div class="modal-dialog modal-fullscreen-sm-down">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="post-modalLabel">{{ postType === 'review' ? 'Create Product Review' : 'Create Post' }}</h5>
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal"><i class="ri-close-fill"></i></button>
          </div>
          <div class="modal-body">
            <!-- Mode Switcher -->
            <div class="mb-3 d-flex bg-soft-primary rounded p-1">
                <button type="button" class="btn flex-grow-1 border-0" 
                        :class="postType === 'normal' ? 'btn-primary shadow' : 'text-primary bg-transparent'"
                        @click="postType = 'normal'">
                    <i class="ri-chat-smile-2-line me-1"></i> Normal Post
                </button>
                <button type="button" class="btn flex-grow-1 border-0" 
                        :class="postType === 'review' ? 'btn-primary shadow' : 'text-primary bg-transparent'"
                        @click="postType = 'review'">
                    <i class="ri-shopping-basket-line me-1"></i> Review Post
                </button>
            </div>

            <div class="d-flex align-items-center mb-3">
              <div class="user-img">
                <img :src="userImg" alt="userimg" class="avatar-60 rounded-circle img-fluid">
              </div>
              <div class="ms-3 w-100">
                  <h5 class="mb-1">{{ postType === 'review' ? 'Product Rating' : 'Share something' }}</h5>
                  <!-- Star Rating (Only for Review) -->
                  <div v-if="postType === 'review'" class="d-flex align-items-center">
                    <i v-for="star in 5" :key="star" 
                       class="ri-star-fill font-size-24 cursor-pointer"
                       :class="star <= rating ? 'text-warning' : 'text-secondary opacity-50'"
                       @click="setRating(star)"></i>
                  </div>
              </div>
            </div>

            <form class="post-text" @submit.prevent="submitPost">
                <div v-if="postType === 'review'" class="row mb-3 align-items-center">
                    <div class="col-7">
                        <input type="text" class="form-control rounded bg-soft-primary border-0" 
                               v-model="productName" placeholder="Product Name (e.g. Jacket)">
                    </div>
                    <div class="col-5">
                        <div class="input-group">
                            <input type="number" class="form-control rounded-start bg-soft-primary border-0 no-spinner" 
                                   v-model="price" placeholder="Price">
                            <span class="input-group-text bg-soft-primary border-0 text-primary fw-bold">₫</span>
                        </div>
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
                
                <!-- Options / Add Photos & Tag Friends -->
                <div class="mb-3 d-flex gap-2">
                  <div class="bg-soft-primary rounded p-3 pointer d-flex align-items-center justify-content-center flex-grow-1" 
                       @click="handleOptionClick({action: 'photo'})">
                      <img :src="smallImg('07.png')" alt="icon" class="img-fluid me-2" style="height: 20px;">
                      <span class="fw-bold text-primary">Photos / Videos</span>
                  </div>
                  <div class="bg-soft-primary rounded p-3 pointer d-flex align-items-center justify-content-center flex-grow-1" 
                       @click="showFriendPicker = !showFriendPicker">
                      <img :src="smallImg('08.png')" alt="icon" class="img-fluid me-2" style="height: 20px;">
                      <span class="fw-bold text-primary">Tag Friends</span>
                  </div>
                </div>

                <!-- Tagged Friends List -->
                <div v-if="selectedFriends.length > 0" class="mb-2 d-flex flex-wrap gap-2">
                    <span v-for="friend in selectedFriends" :key="friend.id" 
                          class="badge bg-soft-primary text-primary p-2 d-flex align-items-center rounded-pill border">
                        <img :src="getAvatar(friend.id, friend.avatar)" class="avatar-20 rounded-circle me-1 border shadow-sm">
                        {{ friend.name }}
                        <i class="ri-close-line ms-1 cursor-pointer font-size-14" @click="toggleFriendTag(friend)"></i>
                    </span>
                </div>

                <!-- Friend Picker (Now below the buttons) -->
                <div v-if="showFriendPicker" class="mb-3 border border-primary rounded p-2 shadow-lg bg-dark" style="max-height: 300px; overflow: hidden; z-index: 100;">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="text-white fw-bold font-size-12 ms-1">Tag Friends Only</span>
                        <button type="button" class="btn btn-sm text-secondary p-0" @click="fetchFriends">
                            <i class="ri-refresh-line"></i>
                        </button>
                    </div>
                    <div class="input-group input-group-sm mb-2">
                        <span class="input-group-text bg-dark border-secondary border-end-0 text-white"><i class="ri-search-line"></i></span>
                        <input type="text" class="form-control bg-dark border-secondary border-start-0 text-white font-size-12" 
                               placeholder="Search friends..." v-model="searchFriendQuery">
                    </div>
                    
                    <div class="friend-list-container" style="max-height: 200px; overflow-y: auto;">
                        <div v-if="loadingFriends" class="text-center py-3">
                            <div class="spinner-border spinner-border-sm text-primary"></div>
                            <div class="text-secondary font-size-10 mt-1">Loading...</div>
                        </div>
                        <div v-else-if="filteredFriends.length === 0" class="text-center py-3 text-secondary">
                            <i class="ri-user-unfollow-line d-block font-size-24 mb-1"></i>
                            <span class="font-size-12">{{ friends.length === 0 ? 'Friend list is empty' : 'No results found' }}</span>
                        </div>
                        <div v-else v-for="friend in filteredFriends" :key="friend.id" 
                             class="d-flex align-items-center p-2 rounded cursor-pointer hover-bg-dark"
                             @click="toggleFriendTag(friend)">
                            <img :src="getAvatar(friend.id, friend.avatar)" class="avatar-30 rounded-circle me-2 border shadow-sm">
                            <span class="flex-grow-1 font-size-14 text-white text-start">{{ friend.name }}</span>
                            <i v-if="isFriendSelected(friend.id)" class="ri-checkbox-circle-fill text-primary font-size-18"></i>
                            <i v-else class="ri-checkbox-blank-circle-line text-secondary opacity-50 font-size-18"></i>
                        </div>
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
import { getFriendList } from '../api/friend'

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
      isFetchingMetadata: false,
      // Tag Friend State
      friends: [],
      selectedFriends: [],
      searchFriendQuery: '',
      showFriendPicker: false,
      loadingFriends: false,
      // Mode State
      postType: 'normal' // 'normal' or 'review'
    }
  },
  watch: {
    postText(newVal) {
        this.debouncedCheckLink(newVal)
    },
    showFriendPicker(newVal) {
        if (newVal && this.friends.length === 0) {
            this.fetchFriends()
        }
    }
  },
  mounted() {
    this.fetchCurrentUser()
    this.fetchFriends()

    // Listen for modal close to reset picker state
    const modalEl = document.getElementById('post-modal')
    if (modalEl) {
        modalEl.addEventListener('hidden.bs.modal', this.onModalHidden)
    }
  },
  beforeUnmount() {
    const modalEl = document.getElementById('post-modal')
    if (modalEl) {
        modalEl.removeEventListener('hidden.bs.modal', this.onModalHidden)
    }
  },
  computed: {
    filteredFriends() {
        if (!this.searchFriendQuery.trim()) return this.friends
        const q = this.searchFriendQuery.toLowerCase()
        return this.friends.filter(f => f.name.toLowerCase().includes(q))
    }
  },
  methods: {
    getAvatar,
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
    async fetchFriends() {
        if (this.loadingFriends) return
        this.loadingFriends = true
        console.log('CreatePost: Fetching friends...')
        try {
            const token = localStorage.getItem('token')
            if (!token) {
                console.warn('CreatePost: No token found for fetching friends')
                return
            }
            
            const base64Url = token.split('.')[1]
            const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
            const currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId
            
            console.log('CreatePost: currentUserId =', currentUserId)
            const res = await getFriendList(0, 100)
            console.log('CreatePost: getFriendList response =', res)
            const rawList = Array.isArray(res) ? res : (res.data || [])
            
            if (rawList.length === 0) {
                console.log('CreatePost: Friend list is empty from API')
            }

            const friendProfiles = await Promise.all(rawList.map(async (f) => {
                const targetId = String(f.senderId || f.SenderId) === String(currentUserId) 
                    ? (f.receiverId || f.ReceiverId) 
                    : (f.senderId || f.SenderId)
                
                try {
                    const profileRes = await getUserProfile(targetId)
                    if (profileRes?.success && profileRes.data) {
                        const u = profileRes.data
                        return {
                            id: targetId,
                            name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || `User ${targetId}`,
                            avatar: u.avatar || u.Avatar
                        }
                    }
                } catch (err) {
                    console.error('CreatePost: Error fetching friend profile', targetId, err)
                }
                return null
            }))
            this.friends = friendProfiles.filter(p => p !== null)
            console.log('CreatePost: Successfully loaded friends:', this.friends.length)
        } catch (e) {
            console.error('CreatePost: Failed to fetch friends', e)
        } finally {
            this.loadingFriends = false
        }
    },
    openFriendPicker() {
        console.log('CreatePost: Opening friend picker...')
        this.showFriendPicker = true
        if (this.friends.length === 0) {
            this.fetchFriends()
        }
    },
    onModalHidden() {
        console.log('CreatePost: Modal hidden, resetting picker state')
        this.showFriendPicker = false
        this.searchFriendQuery = ''
    },
    toggleFriendTag(friend) {
        const index = this.selectedFriends.findIndex(f => f.id === friend.id)
        if (index > -1) {
            this.selectedFriends.splice(index, 1)
        } else {
            this.selectedFriends.push(friend)
        }
    },
    isFriendSelected(friendId) {
        return this.selectedFriends.some(f => f.id === friendId)
    },
    removeImage(index) {
        this.selectedFiles.splice(index, 1)
        this.imagePreviews.splice(index, 1) // URL.revokeObjectURL could be used here for cleanup
    },
    setRating(star) {
        this.rating = star
    },
    async submitPost() {
        if (this.postType === 'review' && !this.rating) {
            alert('Please select a rating for the product review.')
            return
        }
        if (!this.postText.trim()) {
            alert('Please write something.')
            return
        }

        this.isSubmitting = true
        try {
            // Step 0: Append tags to ReviewText
            let finalReviewText = this.postText.trim()
            if (this.selectedFriends.length > 0) {
                const tagIds = this.selectedFriends.map(f => f.id).join(',')
                finalReviewText += ` [tags:${tagIds}]`
            }

            // Step 1: Create Review (Always required)
            const reviewPayload = {
                rating: this.postType === 'review' ? this.rating : 0,
                reviewText: finalReviewText
            }
            const reviewRes = await createAReview(reviewPayload)
            
            if (reviewRes) {
                 const reviewId = reviewRes.reviewId || reviewRes.ReviewId || (reviewRes.data && (reviewRes.data.reviewId || reviewRes.data.ReviewId))
                 
                 if (reviewId) {
                     // Step 2: Create Product Review (Even for normal posts if allowed by backend, using empty product data)
                     const formData = new FormData()
                     formData.append('ReviewId', reviewId)
                     formData.append('ProductName', this.postType === 'review' ? (this.productName || '') : '')
                     formData.append('Price', this.postType === 'review' ? (this.price || 0) : 0)
                     
                     this.selectedFiles.forEach(file => {
                         formData.append('Files', file)
                     })
                     
                     await createAProductReview(formData)
                     
                     alert(this.postType === 'review' ? 'Review posted!' : 'Post shared!')
                     this.resetForm()
                     const modalBtn = document.querySelector('[data-bs-dismiss="modal"]')
                     if (modalBtn) modalBtn.click()
                     this.$emit('post-created')
                }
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
        this.selectedFriends = []
        this.showFriendPicker = false
        this.postType = 'normal'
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
.hover-bg-dark:hover {
    background-color: rgba(255, 255, 255, 0.1);
}
.friend-list-container::-webkit-scrollbar {
    width: 6px;
}
.friend-list-container::-webkit-scrollbar-thumb {
    background: rgba(255,255,255,0.1);
    border-radius: 10px;
}
.avatar-20 { width: 20px; height: 20px; }
.avatar-30 { width: 30px; height: 30px; }

/* Hide Chrome/Safari/Edge/Opera number spinners */
.no-spinner::-webkit-outer-spin-button,
.no-spinner::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Hide Firefox number spinners */
.no-spinner[type=number] {
  -moz-appearance: textfield;
}

.input-group > .no-spinner {
    border-top-right-radius: 0 !important;
    border-bottom-right-radius: 0 !important;
}
.input-group > .input-group-text {
    border-top-left-radius: 0 !important;
    border-bottom-left-radius: 0 !important;
}
</style>
