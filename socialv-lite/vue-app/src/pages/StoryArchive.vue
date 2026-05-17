<template>
  <div class="container py-4">
    <div class="row">
      <div class="col-sm-12">
        <div class="card position-relative inner-page-bg bg-primary" style="height: 150px;">
          <div class="inner-page-title">
            <h3 class="text-white">Saved Stories</h3>
            <p class="text-white">Manage and review your past stories.</p>
          </div>
        </div>
      </div>
      
      <div class="col-sm-12">
        <div class="card">
          <div class="card-body">
            <div v-if="loading" class="text-center py-5">
              <div class="spinner-border text-primary" role="status"></div>
              <p class="mt-2 text-secondary">Loading stories...</p>
            </div>
            
            <div v-else-if="stories.length === 0" class="text-center py-5">
              <i class="ri-history-line font-size-48 text-secondary opacity-25"></i>
              <h5 class="mt-3 text-secondary">No stories in your archive yet.</h5>
            </div>
            
            <div v-else class="row row-cols-2 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-2 g-md-4">
              <div v-for="(story, index) in stories" :key="story.Id || story.id" class="col">
                <div class="card h-100 shadow-sm overflow-hidden story-archive-card">
                  <!-- Media Preview -->
                  <div class="story-preview-area bg-dark position-relative d-flex align-items-center justify-content-center" style="height: 250px; cursor: pointer;" @click="openViewer(story, index)">
                     <img :src="getStoryMedia(story)" class="img-fluid w-100 h-100" style="object-fit: cover;" />
                     <div v-if="isExpired(story)" class="expired-badge"><i class="ri-time-line me-1"></i>Expired</div>
                     <div v-else class="active-badge"><i class="ri-pulse-line me-1"></i>Active</div>
                  </div>
                  
                  <div class="card-body p-2 p-md-3 d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-1">
                        <span class="text-muted small" style="font-size: 11px;"><i class="ri-calendar-line me-1"></i>{{ formatDate(story.CreatedAt || story.createdAt) }}</span>
                        <span class="text-muted small" style="font-size: 11px;" title="Views"><i class="ri-eye-line me-1"></i>{{ story.ViewersCount || story.viewersCount || 0 }}</span>
                    </div>
                    
                    <div class="mt-auto pt-2 border-top d-flex justify-content-between gap-1 gap-md-2">
                        <button class="btn btn-sm btn-outline-danger flex-grow-1" @click="handleDelete(story.Id || story.id)" style="padding: 4px 8px;">
                            <i class="ri-delete-bin-line"></i><span class="d-none d-sm-inline"> Delete</span>
                        </button>
                        <button class="btn btn-sm btn-primary flex-grow-1" @click="handleRepost(story.Id || story.id)" :disabled="repostingId === (story.Id || story.id)" style="padding: 4px 8px;">
                            <span v-if="repostingId === (story.Id || story.id)" class="spinner-border spinner-border-sm"></span>
                            <span v-else><i class="ri-loop-right-line"></i><span class="d-none d-sm-inline"> Repost</span></span>
                        </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- FULLSCREEN STORY VIEWER LIGHTBOX -->
  <div v-if="viewerOpen" class="st-lightbox-overlay d-flex align-items-center justify-content-center" @click="closeViewer">
     <!-- Close Button -->
     <button class="btn btn-link text-white position-absolute" style="top: 20px; right: 20px; z-index: 10002; font-size: 28px;" @click.stop="closeViewer">
        <i class="ri-close-line"></i>
     </button>

     <!-- Main Content Card -->
     <div class="position-relative d-flex align-items-center justify-content-center st-lightbox-card" style="width: 100%; max-width: 420px; height: 85%; max-height: 750px; border-radius: 16px; overflow: hidden; background: #000; box-shadow: 0 10px 30px rgba(0,0,0,0.5);" @click.stop>
        
        <!-- Blurred Background -->
        <div class="position-absolute w-100 h-100" :style="{ backgroundImage: `url(${getStoryMedia(activeStory)})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(20px) brightness(0.4)', zIndex: 1 }"></div>
        
        <!-- Navigation Buttons -->
        <button class="btn btn-link text-white position-absolute st-nav-btn left" @click="prevStory" v-if="activeIndex > 0">
           <i class="ri-arrow-left-s-line"></i>
        </button>
        <button class="btn btn-link text-white position-absolute st-nav-btn right" @click="nextStory" v-if="activeIndex < stories.length - 1">
           <i class="ri-arrow-right-s-line"></i>
        </button>

        <!-- Core Content -->
        <div class="w-100 h-100 d-flex flex-column justify-content-center align-items-center position-relative" style="z-index: 2;">
           
           <!-- User Info (Top Header) -->
           <div class="position-absolute w-100 p-3 d-flex align-items-center" style="top: 0; left: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.8), transparent);">
              <img :src="currentUserAvatarUrl" alt="avatar" class="rounded-circle me-3" style="width: 40px; height: 40px; border: 2px solid #fff; object-fit: cover;">
              <div>
                 <h6 class="text-white mb-0 fw-bold">{{ currentUserName }}</h6>
                 <small class="text-white-50">{{ formatDate(activeStory.CreatedAt || activeStory.createdAt) }}</small>
              </div>
           </div>

           <!-- Media Item -->
           <img :src="getStoryMedia(activeStory)" class="img-fluid w-100" style="max-height: 75%; object-fit: contain;">

           <!-- Caption Overlay -->
           <div v-if="activeStory.Caption || activeStory.caption" class="position-absolute p-3 text-center text-white" style="bottom: 40px; left: 5%; right: 5%; background: rgba(0,0,0,0.6); border-radius: 20px; font-size: 15px;">
              {{ activeStory.Caption || activeStory.caption }}
           </div>

        </div>
     </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { getArchivedStories, deleteStory, repostStory } from '../api/story'
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'
import { store } from '../store'

export default {
  name: 'StoryArchive',
  setup() {
    const stories = ref([])
    const loading = ref(true)
    const repostingId = ref(null)

    // Lightbox state
    const viewerOpen = ref(false)
    const activeStory = ref(null)
    const activeIndex = ref(0)
    
    // User profile state
    const currentUserName = ref('User')
    const currentUserAvatarUrl = ref('/assets/images/user/11.png')

    const fetchArchive = async () => {
      loading.value = true
      try {
        const res = await getArchivedStories()
        if (res.success || Array.isArray(res.data) || Array.isArray(res)) {
            stories.value = res.data || res
        }
      } catch (err) {
        console.error('Failed to load archive:', err)
        store.addNotification('Failed to load story archive.', 'error')
      } finally {
        loading.value = false
      }
    }

    const fetchUserProfileData = async () => {
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const base64Url = token.split('.')[1]
          const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
          const userId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id
          
          if (userId) {
            const res = await getUserProfile(userId)
            if (res && res.success && res.data) {
              const u = res.data
              currentUserName.value = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || 'User'
              currentUserAvatarUrl.value = getAvatar(userId, u.avatar)
            }
          }
        } catch (e) {
          console.error('Failed to decode user profile data:', e)
        }
      }
    }

    const getStoryMedia = (story) => {
        if (!story) return ''
        const mediaUrl = story.MediaUrl || story.mediaUrl
        const userId = story.UserId || story.userId
        if (!mediaUrl) return ''
        if (mediaUrl.startsWith('http') || mediaUrl.startsWith('data:')) return mediaUrl
        
        const fileName = mediaUrl.split('/').pop()
        const baseUrl = import.meta.env.VITE_API_URL || 'https://hoangapi.tryasp.net/api'
        return `${baseUrl}/Story/media/${userId}/${fileName}`
    }

    const isExpired = (story) => {
        const expiresAt = new Date(story.ExpiresAt || story.expiresAt)
        return expiresAt < new Date()
    }

    const formatDate = (dateString) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    }

    const handleDelete = async (id) => {
        const confirmed = await store.showConfirm('Are you sure you want to delete this story permanently?', 'Delete Story')
        if (confirmed) {
            try {
                const res = await deleteStory(id)
                if (res.success || res === true) {
                    store.addNotification('Story deleted successfully!', 'success')
                    stories.value = stories.value.filter(s => (s.Id || s.id) !== id)
                    if (viewerOpen.value && activeStory.value && (activeStory.value.Id || activeStory.value.id) === id) {
                      closeViewer()
                    }
                }
            } catch (err) {
                store.addNotification('Failed to delete story.', 'error')
            }
        }
    }

    const handleRepost = async (id) => {
        repostingId.value = id
        try {
            const res = await repostStory(id)
            if (res.success || res.Id || res.id) {
                store.addNotification('Story reposted successfully!', 'success')
                fetchArchive() 
            }
        } catch (err) {
            store.addNotification('Failed to repost story.', 'error')
        } finally {
            repostingId.value = null
        }
    }

    // Lightbox functions
    const openViewer = (story, index) => {
      activeStory.value = story
      activeIndex.value = index
      viewerOpen.value = true
    }

    const closeViewer = () => {
      viewerOpen.value = false
      activeStory.value = null
      activeIndex.value = 0
    }

    const prevStory = () => {
      if (activeIndex.value > 0) {
        activeIndex.value--
        activeStory.value = stories.value[activeIndex.value]
      }
    }

    const nextStory = () => {
      if (activeIndex.value < stories.value.length - 1) {
        activeIndex.value++
        activeStory.value = stories.value[activeIndex.value]
      }
    }

    onMounted(() => {
      fetchArchive()
      fetchUserProfileData()
    })

    return {
      stories,
      loading,
      repostingId,
      getStoryMedia,
      isExpired,
      formatDate,
      handleDelete,
      handleRepost,
      
      // Lightbox exports
      viewerOpen,
      activeStory,
      activeIndex,
      currentUserName,
      currentUserAvatarUrl,
      openViewer,
      closeViewer,
      prevStory,
      nextStory
    }
  }
}
</script>

<style scoped>
.story-archive-card {
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.story-archive-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
}
.expired-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: rgba(0, 0, 0, 0.6);
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
}
.active-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: rgba(40, 167, 69, 0.8);
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
}

/* Lightbox styles */
.st-lightbox-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.95);
  z-index: 10000;
}
.st-nav-btn {
  font-size: 36px;
  z-index: 10002;
  transition: transform 0.2s;
}
.st-nav-btn:hover {
  transform: translateY(-50%) scale(1.2);
}
.st-nav-btn.left {
  left: -70px;
  top: 50%;
  transform: translateY(-50%);
}
.st-nav-btn.right {
  right: -70px;
  top: 50%;
  transform: translateY(-50%);
}

@media (max-width: 576px) {
  .st-nav-btn.left {
    left: 15px;
    background: rgba(0,0,0,0.6);
    border-radius: 50%;
    width: 44px;
    height: 44px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .st-nav-btn.right {
    right: 15px;
    background: rgba(0,0,0,0.6);
    border-radius: 50%;
    width: 44px;
    height: 44px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .story-preview-area {
    height: 180px !important;
  }
  .st-lightbox-card {
    width: 100vw !important;
    height: 100% !important;
    max-height: 100vh !important;
    border-radius: 0 !important;
  }
  .inner-page-bg {
    height: 100px !important;
  }
  .inner-page-title h3 {
    font-size: 20px !important;
  }
  .inner-page-title p {
    font-size: 11px !important;
  }
}
</style>
