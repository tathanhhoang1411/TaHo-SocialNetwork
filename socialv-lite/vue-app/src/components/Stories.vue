<template>
  <div class="st-root">
    <!-- DASHBOARD SLIDER -->
    <div class="st-dash-wrapper">
      <div class="st-dash-list scroll-hide" ref="scrollContainer">
        <!-- My Story -->
        <div v-if="myStoryGroup" class="st-card my-st" @click="openStoryViewer(myStoryGroup)">
           <img :src="getStoryMedia(myStoryGroup.stories[myStoryGroup.stories.length - 1])" class="st-card-img">
           <div class="st-card-info">
              <div class="st-avatar-ring">
                 <img :src="getUserAvatar(myStoryGroup)" alt="user" class="st-avatar-img">
              </div>
              <div class="st-add-badge" @click.stop="openCreateModal"><i class="ri-add-line"></i></div>
              <div class="st-user-name">Your Story</div>
           </div>
        </div>
        <div v-else class="st-card create-st" @click="openCreateModal">
           <div class="st-create-top">
              <img :src="getAvatar(currentUserId, currentUserAvatar)" class="st-create-avatar-img">
           </div>
           <div class="st-create-bottom">
              <div class="st-plus-circle"><i class="ri-add-line"></i></div>
              <span>Create Story</span>
           </div>
        </div>

        <!-- Others -->
        <div v-for="(group, idx) in otherStoryGroups" :key="idx" class="st-card" @click="openStoryViewer(group)">
           <img :src="getStoryMedia(group.stories[group.stories.length - 1])" class="st-card-img">
           <div class="st-card-info">
              <div class="st-avatar-ring">
                 <img :src="getUserAvatar(group)" alt="user" class="st-avatar-img">
              </div>
              <span v-if="group.isOnline" class="st-online-dot"></span>
              <div class="st-user-name">{{ group.displayName }}</div>
           </div>
        </div>
      </div>

      <!-- NAV BUTTONS (FLOATING) -->
      <button v-if="showPrevBtn" class="st-dash-nav-btn prev" @click="scroll('left')"><i class="ri-arrow-left-s-line"></i></button>
      <button v-if="showNextBtn" class="st-dash-nav-btn next" @click="scroll('right')"><i class="ri-arrow-right-s-line"></i></button>
    </div>

    <!-- FULLSCREEN STORY CREATOR -->
    <div v-if="createModalOpen" class="st-creator-fullscreen">
       <div class="st-creator-header-glass">
          <div class="d-flex align-items-center">
             <button class="st-close-glass-btn me-3" @click="closeCreateModal"><i class="ri-close-line"></i></button>
             <h4 class="mb-0 fw-bold text-white">Create Story</h4>
          </div>
          <div class="d-flex gap-3">
             <button class="btn btn-dark rounded-pill px-4 fw-bold" @click="closeCreateModal">Discard</button>
             <button class="btn btn-primary rounded-pill px-5 fw-bold" @click="handleCreateStory" :disabled="isUploading">
                <span v-if="isUploading" class="spinner-border spinner-border-sm me-2"></span>
                Share to Story
             </button>
          </div>
       </div>

       <div class="st-creator-content">
          <div class="st-creator-sidebar-glass scroll-y st-v-scroll-y">

             <div class="st-sidebar-section mb-4">
                <label class="st-section-title">BACKGROUND</label>
                <div class="st-color-grid">
                   <div v-for="color in bgColors" :key="color" class="st-color-swatch" 
                        :style="{ background: color }" :class="{ active: selectedBgColor === color && !previewUrl }" 
                        @click="selectBgColor(color)"></div>
                </div>
                <button class="btn btn-soft-primary w-100 mt-4 py-2 fw-bold rounded-pill" @click="triggerFileInput">
                   <i class="ri-image-add-line me-2"></i> Add Photo
                </button>
                <input type="file" ref="fileInput" class="d-none" accept="image/*" @change="onFileSelected">
             </div>
             <div class="st-sidebar-section">
                <label class="st-section-title">PRIVACY</label>
                <div class="st-privacy-stack">
                   <div v-for="option in privacyOptions" :key="option.value" 
                        class="st-privacy-card" :class="{ active: storyPrivacy === option.value }" @click="storyPrivacy = option.value">
                      <div class="st-privacy-icon"><i :class="option.icon"></i></div>
                      <div class="ms-3">
                         <div class="fw-bold text-white small">{{ option.label }}</div>
                         <div class="x-small text-white-50">Who can see this</div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
          <div class="st-creator-preview-area">
             <div class="st-phone-mockup-frame">
                <div class="st-phone-inner" :style="{ background: previewUrl ? '#000' : selectedBgColor }">
                   <!-- BLURRED BACKGROUND FOR NON-9:16 IMAGES -->
                   <div v-if="previewUrl" class="st-preview-bg-blur" :style="{ backgroundImage: `url(${previewUrl})` }"></div>
                   
                   <img v-if="previewUrl" :src="previewUrl" class="st-preview-media-img contain">
                   
                   <!-- DRAGGABLE TEXT OVERLAY -->
                   <div class="st-preview-text-container" 
                        :style="{ top: textTop + '%', left: textLeft + '%' }"
                        @mousedown="startDrag"
                        @touchstart="startDrag">
                      <div class="st-preview-editable-box" 
                           contenteditable="true" 
                           @input="updateCaptionFromPreview" 
                           @blur="handleTextBlur" 
                           ref="previewTextRef"
                           :style="{ fontSize: fontSize + 'px' }">
                         {{ storyCaption || 'Type something...' }}
                      </div>
                   </div>
                </div>
             </div>

             <!-- VERTICAL FONT SIZE SLIDER -->
             <div class="st-font-slider-container">
                <div class="st-slider-label"><i class="ri-font-size"></i></div>
                <input type="range" min="12" max="60" v-model="fontSize" class="st-vertical-slider">
             </div>
          </div>
       </div>
    </div>

    <!-- PREMIUM STORY VIEWER -->
    <div v-if="viewerOpen" class="st-viewer-overlay">
       <!-- SIDEBAR -->
       <div class="st-viewer-sidebar-fixed st-v-scroll-y">
          <div class="st-v-header-sticky">
             <div class="st-v-header-sleek mb-4">
                <button class="st-close-glass-btn me-3" @click="closeViewer">
                   <i class="ri-close-line"></i>
                </button>
                <h3 class="fw-bold text-white mb-0">Stories</h3>
             </div>
          </div>
          <div class="st-v-group">
             <h6 class="st-v-sub-label">Your Story</h6>
             <div v-if="myStoryGroup" class="st-v-item-card" :class="{ active: activeIdx === getMyIdx() }" @click="selectGroupFromSidebar(getMyIdx())">
                <div class="st-v-avatar-ring unread"><img :src="getUserAvatar(myStoryGroup)" alt="user"></div>
                <div class="ms-3">
                   <div class="fw-bold text-white">Your Story</div>
                   <div class="text-white-50 small">{{ myStoryGroup.stories.length }} tin</div>
                </div>
             </div>
             <div v-else class="st-v-item-card create" @click="triggerFileInputFromViewer">
                <div class="st-v-plus-box"><i class="ri-add-line"></i></div>
                <div class="ms-3 text-white fw-bold">Create Story</div>
             </div>
          </div>
          <div class="st-v-group mt-4">
             <h6 class="st-v-sub-label">All Stories</h6>
             <div v-for="(group, idx) in otherStoryGroups" :key="idx" class="st-v-item-card" :class="{ active: activeIdx === getOtherIdx(idx) }" @click="selectGroupFromSidebar(getOtherIdx(idx))">
                <div class="st-v-avatar-ring" :class="{ unread: !group.stories.every(s => s.IsViewed) }"><img :src="getUserAvatar(group)" alt="user"></div>
                <div class="ms-3 flex-grow-1 overflow-hidden">
                   <div class="fw-bold text-white text-truncate">{{ group.displayName }}</div>
                   <div class="text-white-50 small">{{ group.stories.length }} tin</div>
                </div>
             </div>
          </div>
       </div>

       <!-- MAIN CONTENT AREA -->
       <div class="st-viewer-main-content">
          <div class="st-player-viewport">
             <button class="st-p-nav prev" @click="handlePrev" v-if="activeIdx > 0 || activeStoryIdx > 0"><i class="ri-arrow-left-s-line"></i></button>
             <button class="st-p-nav next" @click="handleNext"><i class="ri-arrow-right-s-line"></i></button>

             <div class="st-p-card-fixed" v-if="activeGroup && activeGroup.stories[activeStoryIdx]">
                <!-- THE STORY CONTENT (LAYER 1 & 2) -->
                <div class="st-p-media-stack">
                   <div class="st-p-bg-blur" :style="{ backgroundImage: `url(${getStoryMedia(activeGroup?.stories[activeStoryIdx])})` }"></div>
                   <div class="st-p-media-inner">
                      <img :src="getStoryMedia(activeGroup?.stories[activeStoryIdx])" alt="story" class="st-p-image-main">
                      <div v-if="activeGroup?.stories[activeStoryIdx]?.Caption" class="st-p-caption-pill">
                         {{ activeGroup.stories[activeStoryIdx].Caption }}
                      </div>
                   </div>
                </div>

                <!-- THE HEADER (FORCED AT TOP - LAYER 999) -->
                <div class="st-p-header-top-hard-fixed">
                   <div class="st-p-progress-container">
                      <div v-for="(s, sIdx) in activeGroup?.stories" :key="s.Id || sIdx" class="st-p-progress-track">
                         <div class="st-p-progress-fill" :style="{ width: sIdx < activeStoryIdx ? '100%' : (sIdx === activeStoryIdx ? progress + '%' : '0%') }"></div>
                      </div>
                   </div>
                   <div class="st-p-user-info">
                      <div class="d-flex align-items-center">
                         <img :src="getUserAvatar(activeGroup)" alt="user" class="st-p-user-avatar">
                         <div class="ms-2">
                            <div class="text-white fw-bold small lh-1">{{ activeGroup?.displayName }}</div>
                            <div class="d-flex align-items-center text-white-75 x-small mt-1">
                               <i :class="getPrivacyIcon(activeGroup?.stories[activeStoryIdx])" class="me-1" style="font-size: 10px;"></i>
                               <span>{{ getTimeAgo(activeGroup?.stories[activeStoryIdx]?.CreatedAt) }}</span>
                            </div>
                         </div>
                      </div>
                      <div class="d-flex gap-2">
                         <button class="st-p-icon-btn" @click="isPaused = !isPaused"><i :class="isPaused ? 'ri-play-fill' : 'ri-pause-fill'"></i></button>
                         <button v-if="isMyStory(activeGroup)" class="st-p-icon-btn text-danger" @click="handleDeleteActiveStory"><i class="ri-delete-bin-line"></i></button>
                         <button class="st-p-icon-btn"><i class="ri-more-fill"></i></button>
                         <button class="st-p-icon-btn text-white" @click="closeViewer"><i class="ri-close-line" style="font-size: 20px;"></i></button>
                      </div>
                   </div>
                </div>

                <!-- THE FOOTER (OVERLAY AT BOTTOM OF CARD) -->
                <div class="st-p-footer-overlay-fixed">
                    <div v-if="isMyStory(activeGroup)" class="st-p-viewer-count-bar-mini" @click="openViewersList">
                        <i class="ri-eye-line me-2"></i> <span>{{ activeGroup?.stories[activeStoryIdx]?.ViewersCount || 0 }} viewers</span>
                    </div>
                     <div v-else class="w-100">
                         <!-- Quick Reactions Above Input Box -->
                         <div class="st-p-emoji-quick-mini mb-3 d-flex justify-content-around px-2 font-size-22" style="gap: 15px;">
                             <span v-for="emoji in ['❤️', '🙌', '🔥', '👏', '😢', '😍']" :key="emoji" @click="sendQuickReaction(emoji)" class="reaction-emoji-btn" style="cursor: pointer; transition: transform 0.2s;">{{ emoji }}</span>
                         </div>
                         <div class="st-p-reply-input-box-glass">
                             <input type="text" v-model="replyText" class="st-p-reply-field-minimal" placeholder="Send message..." @focus="pauseProgress" @blur="resumeProgress" @keyup.enter="handleSendReply">
                         </div>
                     </div>
                </div>
             </div>
          </div>
       </div>

       <!-- VIEWERS LIST -->
       <div v-if="viewersListOpen" class="st-v-modal-overlay-glass" @click.self="viewersListOpen = false">
          <div class="st-v-modal-card-sleek slide-up">
             <div class="st-v-modal-header-sleek">
                <div><h5 class="mb-0 fw-bold text-white">Story Insights</h5><span class="text-white-50 x-small">Activity for this story</span></div>
                <button class="st-close-circle sm" @click="viewersListOpen = false"><i class="ri-close-line"></i></button>
             </div>
             <div class="st-v-modal-body-scroll st-v-scroll-y">
                <div v-if="loadingViewers" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
                <div v-else-if="currentViewers.length === 0" class="text-center py-5 text-white-50">No viewers yet</div>
                <div v-else class="st-v-viewer-list">
                   <div v-for="viewer in currentViewers" :key="viewer.UserId || viewer.userId" class="st-v-viewer-row">
                      <img :src="getViewerAvatar(viewer)" class="st-v-viewer-avatar-48">
                      <div class="ms-3 flex-grow-1">
                         <div class="fw-bold text-white small">{{ viewer.FirstName || viewer.firstName || '' }} {{ viewer.LastName || viewer.lastName || '' }}</div>
                         <div class="text-white-50 x-small">{{ getTimeAgo(viewer.ViewedAt || viewer.viewedAt) }}</div>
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
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { getFeedStories, createStory, deleteStory, getStoryViewers, markAsViewed } from '../api/story'
import { sendMessage } from '../api/chat'
import { getAvatar } from '../utils/avatar'
import { store } from '../store'

export default {
  name: 'Stories',
  setup() {
    const storyGroups = ref([])
    const myStoryGroup = ref(null)
    const otherStoryGroups = ref([])
    const currentUserAvatar = ref(null)
    const loading = ref(true)
    
    const fetchCurrentProfile = async () => {
        if (!currentUserId.value) return
        try {
            const { getUserProfile } = await import('../api/auth')
            const res = await getUserProfile(currentUserId.value)
            const data = res.data || res
            if (data && (data.avatar || data.Avatar || data.userAvatar || data.UserAvatar)) {
                currentUserAvatar.value = data.avatar || data.Avatar || data.userAvatar || data.UserAvatar
            }
        } catch (e) {}
    }
    const scrollContainer = ref(null)
    const fileInput = ref(null)
    const showNextBtn = ref(false)
    const showPrevBtn = ref(false)
    const previewTextRef = ref(null)
    const currentUserId = computed(() => {
        const token = localStorage.getItem('token')
        if (!token) return null
        try {
            const base64Url = token.split('.')[1]
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            const decoded = JSON.parse(jsonPayload)
            return decoded.userId || decoded.nameid || decoded.UserID || decoded.id || 
                   decoded.sub || decoded.nameId || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
        } catch (e) { return null }
    })
    const createModalOpen = ref(false)
    const selectedFile = ref(null)
    const previewUrl = ref('')
    const storyCaption = ref('')
    const storyPrivacy = ref(0)
    const isUploading = ref(false)
    const fontSize = ref(24)
    const textTop = ref(50)
    const textLeft = ref(50)
    let isDragging = false
    let startY = 0
    let startX = 0
    let initialTop = 50
    let initialLeft = 50

    const startDrag = (e) => {
        isDragging = true
        const event = e.touches ? e.touches[0] : e
        startX = event.clientX
        startY = event.clientY
        initialTop = textTop.value
        initialLeft = textLeft.value
        document.addEventListener('mousemove', onDrag)
        document.addEventListener('mouseup', stopDrag)
        document.addEventListener('touchmove', onDrag)
        document.addEventListener('touchend', stopDrag)
    }

    const onDrag = (e) => {
        if (!isDragging) return
        const event = e.touches ? e.touches[0] : e
        const dx = ((event.clientX - startX) / window.innerWidth) * 100 * 2
        const dy = ((event.clientY - startY) / window.innerHeight) * 100 * 2
        textTop.value = Math.max(5, Math.min(95, initialTop + dy))
        textLeft.value = Math.max(5, Math.min(95, initialLeft + dx))
    }

    const stopDrag = () => {
        isDragging = false
        document.removeEventListener('mousemove', onDrag)
        document.removeEventListener('mouseup', stopDrag)
        document.removeEventListener('touchmove', onDrag)
        document.removeEventListener('touchend', stopDrag)
    }

    const onFileSelected = (event) => { 
        const file = event.target.files[0]; 
        if (!file) return; 
        selectedFile.value = file; 
        previewUrl.value = URL.createObjectURL(file) 
    }
    const selectedBgColor = ref('linear-gradient(45deg, #ff9a9e 0%, #fad0c4 99%, #fad0c4 100%)')
    const bgColors = ['linear-gradient(45deg, #ff9a9e 0%, #fad0c4 99%, #fad0c4 100%)','linear-gradient(to top, #a18cd1 0%, #fbc2eb 100%)','linear-gradient(120deg, #f6d365 0%, #fda085 100%)','linear-gradient(to right, #4facfe 0%, #00f2fe 100%)','linear-gradient(to right, #43e97b 0%, #38f9d7 100%)','linear-gradient(to right, #fa709a 0%, #fee140 100%)']
    const privacyOptions = [{ value: 0, label: 'Public', icon: 'ri-global-line' },{ value: 1, label: 'Friends', icon: 'ri-group-line' },{ value: 2, label: 'Only Me', icon: 'ri-lock-line' }]
    const viewerOpen = ref(false)
    const activeGroup = ref(null)
    const activeIdx = ref(-1)
    const activeStoryIdx = ref(0)
    const progress = ref(0)
    const isPaused = ref(false)
    const replyText = ref('')
    let progressInterval = null
    const viewersListOpen = ref(false)
    const currentViewers = ref([])
    const loadingViewers = ref(false)
    const fetchStories = async () => {
      try {
        loading.value = true
        const res = await getFeedStories()
        const data = res.success ? res.data : res
        if (Array.isArray(data)) {
           const groups = {}
           data.forEach(s => {
             s.CreatedAt = s.CreatedAt || s.createdAt
             s.Privacy = s.Privacy ?? s.privacy
             s.UserId = s.UserId || s.userId
             s.MediaUrl = s.MediaUrl || s.mediaUrl
             s.ViewersCount = s.ViewersCount || s.viewersCount || (s.viewers ? s.viewers.length : 0) || 0
             
             const uid = s.UserId
             if (!groups[uid]) {
               const firstName = s.FirstName || s.firstName || ''
               const lastName = s.LastName || s.lastName || ''
               groups[uid] = { userId: uid, displayName: `${lastName} ${firstName}`.trim() || s.Username || s.username || 'User', userAvatar: s.UserAvatar || s.userAvatar, stories: [], isOnline: store.isUserOnline(uid) }
             }
             groups[uid].stories.push(s)
           })
           const allGroups = Object.values(groups).map(g => { g.stories.sort((a, b) => new Date(a.CreatedAt) - new Date(b.CreatedAt)); return g })
           myStoryGroup.value = allGroups.find(g => String(g.userId) === String(currentUserId.value))
           otherStoryGroups.value = allGroups.filter(g => String(g.userId) !== String(currentUserId.value))
           otherStoryGroups.value.sort((a, b) => { 
              const latestA = new Date(a.stories[a.stories.length-1].CreatedAt); 
              const latestB = new Date(b.stories[b.stories.length-1].CreatedAt); 
              return latestB - latestA 
           })
           storyGroups.value = myStoryGroup.value ? [myStoryGroup.value, ...otherStoryGroups.value] : otherStoryGroups.value
           setTimeout(handleScroll, 100)
        }
      } catch (err) { } finally { loading.value = false }
    }
    const getMyIdx = () => myStoryGroup.value ? 0 : -1
    const getOtherIdx = (idx) => myStoryGroup.value ? idx + 1 : idx
    const getStoryMedia = (story) => {
      if (!story) return '/assets/images/page-img/s1.jpg'
      const userId = story.UserId || story.userId
      const fileName = story.MediaUrl || story.mediaUrl
      if (!fileName) return '/assets/images/page-img/s1.jpg'
      if (fileName.startsWith('http')) return fileName
      const baseUrl = import.meta.env.VITE_API_URL || ''
      const nameOnly = fileName.includes('/') ? fileName.split('/').pop() : fileName
      return `${baseUrl}/Story/media/${userId}/${nameOnly}`.replace(/([^:]\/)\/+/g, "$1")
    }
    const isPublic = (story) => { if (!story) return true; const p = story.Privacy ?? story.privacy; return p == 0 || p === 'Public' || p === 'public' }
    const isFriends = (story) => { if (!story) return false; const p = story.Privacy ?? story.privacy; return p == 1 || p === 'Friends' || p === 'friends' }
    const getUserAvatar = (group) => getAvatar(group?.userId, group?.userAvatar)
    const getViewerAvatar = (viewer) => getAvatar(viewer?.UserId || viewer?.userId, viewer?.UserAvatar || viewer?.userAvatar)
    const getTimeAgo = (date) => {
        if (!date) return 'Recently'
        const d = new Date(date)
        if (isNaN(d.getTime())) return 'Recently'
        const seconds = Math.floor((new Date() - d) / 1000)
        if (seconds < 60) return 'Just now'
        const minutes = Math.floor(seconds / 60)
        if (minutes < 60) return `${minutes}m ago`
        const hours = Math.floor(minutes / 60)
        if (hours < 24) return `${hours}h ago`
        return d.toLocaleDateString()
    }
    const triggerFileInput = () => fileInput.value?.click()
    const triggerFileInputFromViewer = () => { closeViewer(); openCreateModal(); }

    const openCreateModal = () => { createModalOpen.value = true; storyCaption.value = ''; previewUrl.value = ''; selectedFile.value = null; textTop.value = 50; textLeft.value = 50; fontSize.value = 28; }
    const closeCreateModal = () => { createModalOpen.value = false; if (fileInput.value) fileInput.value.value = '' }
    const selectBgColor = (color) => { selectedBgColor.value = color; previewUrl.value = ''; selectedFile.value = null; }
    const updateCaptionFromPreview = (event) => { storyCaption.value = event.target.innerText }
    const handleTextBlur = (event) => { if (!event.target.innerText.trim()) { storyCaption.value = ''; event.target.innerText = 'Type something...' } }
    const handleCreateStory = async () => {
       try {
          isUploading.value = true; const formData = new FormData()
          const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1920;
          const ctx = canvas.getContext('2d');
          
          if (selectedFile.value) {
             const img = new Image();
             img.src = URL.createObjectURL(selectedFile.value);
             await new Promise(resolve => { img.onload = resolve });
             
             // Draw blurred background to fill 9:16
             ctx.filter = 'blur(30px) brightness(0.5)';
             ctx.drawImage(img, -100, -100, canvas.width + 200, canvas.height + 200);
             ctx.filter = 'none';
             
             // Draw actual image scaled to fit
             const imgRatio = img.width / img.height;
             const canvasRatio = canvas.width / canvas.height;
             let drawWidth, drawHeight, drawX, drawY;
             
             if (imgRatio > canvasRatio) {
                 drawWidth = canvas.width;
                 drawHeight = canvas.width / imgRatio;
             } else {
                 drawHeight = canvas.height;
                 drawWidth = canvas.height * imgRatio;
             }
             drawX = (canvas.width - drawWidth) / 2;
             drawY = (canvas.height - drawHeight) / 2;
             
             ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
          } else {
             if (selectedBgColor.value.includes('gradient')) {
                const grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
                const matches = selectedBgColor.value.match(/#[a-fA-F0-9]{3,6}/g)
                if (matches && matches.length >= 2) {
                    grd.addColorStop(0, matches[0]);
                    grd.addColorStop(1, matches[matches.length - 1]);
                    ctx.fillStyle = grd;
                } else {
                    ctx.fillStyle = '#333';
                }
             } else {
                ctx.fillStyle = selectedBgColor.value;
             }
             ctx.fillRect(0, 0, canvas.width, canvas.height)
          }
          
          if (storyCaption.value && storyCaption.value !== 'Type something...') {
             ctx.fillStyle = 'white';
             const canvasFontSize = Math.round(fontSize.value * (1080 / 300));
             ctx.font = `bold ${canvasFontSize}px Arial`;
             ctx.textAlign = 'center';
             ctx.textBaseline = 'middle';
             ctx.shadowColor = 'rgba(0,0,0,0.8)';
             ctx.shadowBlur = 20;
             ctx.shadowOffsetX = 0;
             ctx.shadowOffsetY = 4;
             
             const lines = storyCaption.value.split('\n');
             const x = canvas.width / 2;
             const y = canvas.height * (textTop.value / 100);
             const lineHeight = canvasFontSize * 1.2;
             lines.forEach((line, i) => {
                 ctx.fillText(line, x, y + (i - (lines.length-1)/2) * lineHeight);
             });
          }
          
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9))
          formData.append('file', blob, 'story.jpg'); formData.append('Type', 1)
          formData.append('Privacy', storyPrivacy.value); formData.append('Caption', storyCaption.value)
          const res = await createStory(formData)
          if (res.success || res.Id) { store.addNotification('Story posted!', 'success'); closeCreateModal(); fetchStories() }
       } catch (err) { } finally { isUploading.value = false }
    }
    const isMyStory = (group) => group && currentUserId.value && String(group.userId) === String(currentUserId.value)
    const handleDeleteActiveStory = async () => {
        const storyId = activeGroup.value?.stories[activeStoryIdx.value]?.Id || activeGroup.value?.stories[activeStoryIdx.value]?.id
        if (!storyId) return
        pauseProgress()
        const confirmed = await store.showConfirm('Delete this story?', 'Delete Story')
        if (confirmed) {
            try {
                const res = await deleteStory(storyId)
                if (res.success || res === true) {
                    store.addNotification('Story deleted', 'success'); await fetchStories()
                    const newGroup = storyGroups.value.find(g => g.userId === activeGroup.value.userId)
                    if (!newGroup || newGroup.stories.length === 0) closeViewer()
                    else { activeGroup.value = newGroup; if (activeStoryIdx.value >= newGroup.stories.length) activeStoryIdx.value = newGroup.stories.length - 1; startProgress() }
                } else { resumeProgress() }
            } catch (e) { resumeProgress() }
        } else { resumeProgress() }
    }
    const openStoryViewer = (group) => { activeGroup.value = group; activeIdx.value = storyGroups.value.findIndex(g => g.userId === group.userId); activeStoryIdx.value = 0; viewerOpen.value = true; viewersListOpen.value = false; replyText.value = ''; startProgress() }
    const closeViewer = () => { viewerOpen.value = false; progress.value = 0; isPaused.value = false; clearInterval(progressInterval) }
    const startProgress = () => { 
        progress.value = 0; 
        clearInterval(progressInterval); 
        isPaused.value = false; 
        
        const story = activeGroup.value?.stories[activeStoryIdx.value]
        if (story) {
            const storyId = story.Id || story.id
            if (storyId && !isMyStory(activeGroup.value) && !story.viewedLocally) {
                markAsViewed(storyId).catch(() => {})
                story.viewedLocally = true
            }
        }
        
        progressInterval = setInterval(() => { 
            if (!isPaused.value && !viewersListOpen.value) { 
                progress.value += 1.5; 
                if (progress.value >= 100) handleNext() 
            } 
        }, 100) 
    }
    const handleNext = () => { if (!activeGroup.value) return; if (activeStoryIdx.value < activeGroup.value.stories.length - 1) { activeStoryIdx.value++; startProgress() } else if (activeIdx.value < storyGroups.value.length - 1) { activeIdx.value++; activeGroup.value = storyGroups.value[activeIdx.value]; activeStoryIdx.value = 0; startProgress() } else closeViewer() }
    const handlePrev = () => { if (!activeGroup.value) return; if (activeStoryIdx.value > 0) { activeStoryIdx.value--; startProgress() } else if (activeIdx.value > 0) { activeIdx.value--; activeGroup.value = storyGroups.value[activeIdx.value]; activeStoryIdx.value = activeGroup.value.stories.length - 1; startProgress() } }
    const selectGroupFromSidebar = (idx) => { activeIdx.value = idx; activeGroup.value = storyGroups.value[idx]; activeStoryIdx.value = 0; startProgress() }
    const pauseProgress = () => { isPaused.value = true }
    const resumeProgress = () => { isPaused.value = false }
    const openViewersList = async () => {
       const storyId = activeGroup.value?.stories[activeStoryIdx.value]?.Id || activeGroup.value?.stories[activeStoryIdx.value]?.id
       if (!storyId) return
       viewersListOpen.value = true; pauseProgress()
       try { loadingViewers.value = true; const res = await getStoryViewers(storyId); currentViewers.value = res.success ? res.data : res } catch (err) { } finally { loadingViewers.value = false }
    }
    const handleSendReply = async () => { if (!replyText.value.trim()) return; const content = replyText.value; replyText.value = ''; try { await sendMessage({ receiverId: activeGroup.value.userId, content: `Replied: ${content}`, messageType: 0 }); store.addNotification('Reply sent!', 'success'); resumeProgress() } catch (err) { } }
    const sendQuickReaction = async (emoji) => { if (!activeGroup.value) return; try { await sendMessage({ receiverId: activeGroup.value.userId, content: `Reacted ${emoji}`, messageType: 0 }); store.addNotification('Sent!', 'success') } catch (err) { } }
    const handleSeeAll = () => { if (storyGroups.value.length > 0) openStoryViewer(storyGroups.value[0]) }
    const scroll = (direction) => { const amount = direction === 'right' ? 400 : -400; scrollContainer.value?.scrollBy({ left: amount, behavior: 'smooth' }) }
    const handleScroll = () => { 
        if (!scrollContainer.value) return
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainer.value; 
        showPrevBtn.value = scrollLeft > 10; 
        showNextBtn.value = scrollLeft < (scrollWidth - clientWidth - 10) 
    }
    onMounted(async () => { 
        await fetchCurrentProfile()
        await fetchStories()
        scrollContainer.value?.addEventListener('scroll', handleScroll) 
    })
    onUnmounted(() => { scrollContainer.value?.removeEventListener('scroll', handleScroll); clearInterval(progressInterval) })
    const getPrivacyIcon = (story) => {
        if (!story) return 'ri-global-line'
        const p = story.Privacy ?? story.privacy
        if (p === 0 || p === 'Public' || p === 'public') return 'ri-global-line'
        if (p === 1 || p === 'Friends' || p === 'friends') return 'ri-group-line'
        return 'ri-lock-line'
    }
    return { storyGroups, myStoryGroup, otherStoryGroups, loading, scrollContainer, fileInput, showNextBtn, showPrevBtn, previewTextRef, viewerOpen, activeGroup, activeIdx, activeStoryIdx, progress, replyText, createModalOpen, previewUrl, storyCaption, storyPrivacy, isUploading, viewersListOpen, currentViewers, loadingViewers, isPaused, privacyOptions, bgColors, selectedBgColor, textTop, textLeft, fontSize, currentUserId, currentUserAvatar, startDrag, getStoryMedia, isPublic, isFriends, getUserAvatar, getViewerAvatar, getTimeAgo, getPrivacyIcon, scroll, getMyIdx, getOtherIdx, triggerFileInput, triggerFileInputFromViewer, onFileSelected, closeCreateModal, handleCreateStory, isMyStory, handleDeleteActiveStory, openStoryViewer, closeViewer, handleNext, handlePrev, handleSeeAll, handleSendReply, sendQuickReaction, pauseProgress, updateCaptionFromPreview, handleTextBlur, resumeProgress, openViewersList, selectGroupFromSidebar, openCreateModal, selectBgColor, getAvatar }
  }
}
</script>

<style scoped>
/* GENERAL STABILITY */
.st-root { width: 100%; position: relative; }
.scroll-hide::-webkit-scrollbar { width: 4px; }
.scroll-hide::-webkit-scrollbar-track { background: transparent; }
.scroll-hide::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
.scroll-hide::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
.scroll-hide { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.1) transparent; }

/* Dashboard Slider */
.st-dash-wrapper { padding: 0 10px; position: relative; }
.st-dash-list { display: flex; gap: 15px; overflow-x: auto; padding: 10px 0; scroll-behavior: smooth; position: relative; }
.st-dash-nav-btn { position: absolute; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; border-radius: 50%; background: #242526; border: 1px solid rgba(255,255,255,0.1); color: white; display: flex; align-items: center; justify-content: center; font-size: 24px; cursor: pointer; z-index: 20; box-shadow: 0 4px 10px rgba(0,0,0,0.3); transition: 0.2s; }
.st-dash-nav-btn:hover { background: #3a3b3c; transform: translateY(-50%) scale(1.1); }
.st-dash-nav-btn.prev { left: -20px; }
.st-dash-nav-btn.next { right: -20px; }
.st-card { min-width: 110px; max-width: 110px; height: 190px; border-radius: 12px; overflow: hidden; position: relative; cursor: pointer; background: #242526; flex-shrink: 0; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
.st-card-img { width: 100%; height: 100%; object-fit: cover; }
.st-card-info { position: absolute; top: 0; left: 0; width: 100%; height: 100%; padding: 10px; background: linear-gradient(rgba(0,0,0,0.3), transparent 40%, rgba(0,0,0,0.8)); display: flex; flex-direction: column; justify-content: space-between; z-index: 5; }
.create-st { background: #242526; display: flex; flex-direction: column; }
.st-create-top { flex: 1.2; display: flex; align-items: center; justify-content: center; background: #3a3b3c; overflow: hidden; }
.st-create-avatar-img { width: 100%; height: 100%; object-fit: cover; opacity: 0.8; transition: 0.3s; }
.create-st:hover .st-create-avatar-img { transform: scale(1.1); opacity: 1; }
.st-create-bottom { flex: 0.8; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; padding-top: 15px; color: white; font-weight: 600; font-size: 12px; }
.st-plus-circle { position: absolute; top: -18px; width: 34px; height: 34px; border-radius: 50%; background: #0084ff; border: 4px solid #242526; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px; }
.st-avatar-ring { width: 38px; height: 38px; border-radius: 50%; border: 3px solid #0084ff; padding: 2px; }
.st-avatar-img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.st-user-name { color: white; font-size: 11px; font-weight: 700; text-align: center; }
.st-add-badge { position: absolute; bottom: 35px; left: 50%; transform: translateX(-50%); width: 28px; height: 28px; background: #0084ff; border-radius: 50%; border: 2px solid #242526; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px; }

/* VISIBLE SCROLLBAR */
.st-v-scroll-y { overflow-y: auto !important; }
.st-v-scroll-y::-webkit-scrollbar { width: 6px; }
.st-v-scroll-y::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.25); border-radius: 10px; }

/* FULLSCREEN OVERLAYS - SHARED BASE */
.st-creator-fullscreen, .st-viewer-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  z-index: 95000 !important;
  display: flex !important;
}

/* CREATOR: column layout (header on top, content below) */
.st-creator-fullscreen {
  flex-direction: column !important;
  background: #18191a !important;
}

/* VIEWER: row layout (sidebar left, main content right) */
.st-viewer-overlay {
  flex-direction: row !important;
  background: #000 !important;
}

/* STORY VIEWER SIDEBAR */
.st-viewer-sidebar-fixed { width: 360px; min-width: 360px; background: #1c1c1e; padding: 25px; border-right: 1px solid rgba(255,255,255,0.05); flex-shrink: 0; height: 100vh; }
.st-v-sub-label { color: #8e8e93; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; display: block; }
.st-v-item-card { display: flex; align-items: center; padding: 12px; border-radius: 15px; cursor: pointer; transition: 0.2s; margin-bottom: 5px; }
.st-v-item-card:hover { background: rgba(255,255,255,0.05); }
.st-v-item-card.active { background: rgba(0, 132, 255, 0.1); border-left: 3px solid #0084ff; }
.st-v-avatar-ring { width: 54px; height: 54px; min-width: 54px; border-radius: 50%; padding: 3px; background: #3a3b3c; }
.st-v-avatar-ring.unread { background: linear-gradient(45deg, #0084ff, #00c6ff); }
.st-v-avatar-ring img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 2px solid #1c1c1e; }

/* PLAYER MAIN AREA */
.st-viewer-main-content { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #000; position: relative; overflow: hidden; padding: 20px; }
.st-player-viewport { width: auto; height: 100%; max-height: 800px; aspect-ratio: 9/16; position: relative; flex-shrink: 0; }
.st-p-card-fixed { width: 100%; height: 100%; border-radius: 15px; overflow: hidden; background: #111; position: relative; }

/* HEADER (HARD-FIXED AT TOP OF CARD) */
.st-p-header-top-hard-fixed {
  position: absolute !important; 
  top: 0px !important; 
  left: 0 !important; 
  width: 100% !important; 
  z-index: 9999 !important;
  background: linear-gradient(rgba(0,0,0,0.95), rgba(0,0,0,0.6) 40%, transparent) !important;
  padding: 15px 20px 40px !important; 
  display: block !important;
  bottom: auto !important;
}
.st-p-progress-container { display: flex; gap: 6px; margin-bottom: 15px; width: 100%; height: 4px; position: relative; z-index: 10000; }
.st-p-progress-track { flex: 1; height: 4px; background: rgba(255,255,255,0.3); border-radius: 4px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.5); }
.st-p-progress-fill { height: 100%; background: #ffffff !important; border-radius: 4px; box-shadow: 0 0 10px rgba(255,255,255,0.8); }
.st-p-user-info { display: flex; justify-content: space-between; align-items: center; width: 100%; }
.st-p-user-avatar { width: 42px !important; height: 42px !important; border-radius: 50% !important; border: 2px solid #0084ff !important; object-fit: cover !important; }
.st-p-icon-btn { background: transparent; border: none; color: white; font-size: 22px; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }

/* MEDIA STACK (ENSURE VISIBILITY) */
.st-p-media-stack { width: 100%; height: 100%; position: absolute; top: 0; left: 0; z-index: 1; }
.st-p-bg-blur { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-size: cover; background-position: center; filter: blur(50px) brightness(0.4); z-index: 1; }
.st-p-media-inner { position: relative; z-index: 2; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
.st-p-image-main { max-width: 100%; max-height: 100%; object-fit: contain; position: relative; z-index: 5; }

/* NAV ARROWS */
.st-p-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 54px; height: 54px; background: rgba(255,255,255,0.1); border: none; border-radius: 50%; color: white; font-size: 30px; display: flex; align-items: center; justify-content: center; z-index: 100; }
.st-p-nav.prev { left: -80px; }
.st-p-nav.next { right: -80px; }

/* CREATOR STUDIO */
.st-creator-header-glass { padding: 15px 30px; background: rgba(36, 37, 38, 0.95); backdrop-filter: blur(15px); border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; position: relative; z-index: 100; }
.st-creator-content { flex: 1; display: flex; overflow: hidden; height: calc(100vh - 70px); }
.st-creator-sidebar-glass { width: 360px; min-width: 360px; background: #242526; padding: 25px; border-right: 1px solid rgba(255,255,255,0.1); overflow-y: auto !important; display: flex; flex-direction: column; gap: 25px; }
.st-creator-preview-area { flex: 1; display: flex; align-items: center; justify-content: center; background: #111; }
.st-phone-mockup-frame { width: 300px; height: 534px; border-radius: 30px; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,0.7); border: 6px solid #333; }
.st-phone-inner { width: 100%; height: 100%; position: relative; overflow: hidden; }
.st-preview-bg-blur { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-size: cover; background-position: center; filter: blur(30px) brightness(0.5); transform: scale(1.1); z-index: 1; }
.st-preview-media-img { width: 100%; height: 100%; object-fit: cover; position: relative; z-index: 2; }
.st-preview-media-img.contain { object-fit: contain !important; }

.st-preview-text-container { position: absolute; width: 100%; display: flex; justify-content: center; z-index: 10; transform: translate(-50%, -50%); cursor: move; left: 50%; top: 50%; }
.st-preview-editable-box { color: white; font-weight: 800; text-align: center; text-shadow: 0 2px 12px rgba(0,0,0,1); outline: none; min-width: 50px; line-height: 1.2; padding: 10px; }

/* FONT SLIDER */
.st-font-slider-container { position: absolute; right: 40px; height: 300px; display: flex; flex-direction: column; align-items: center; gap: 15px; }
.st-slider-label { color: white; font-size: 20px; opacity: 0.7; }
.st-vertical-slider { appearance: none; width: 6px; height: 100%; background: rgba(255,255,255,0.1); border-radius: 10px; outline: none; writing-mode: bt-lr; -webkit-appearance: slider-vertical; }
.st-vertical-slider::-webkit-slider-thumb { appearance: none; width: 24px; height: 24px; background: #0084ff; border-radius: 50%; cursor: pointer; border: 3px solid white; box-shadow: 0 0 10px rgba(0,132,255,0.5); }
.st-section-title { display: block; margin-bottom: 12px; color: #8e8e93; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
.st-color-grid { display: flex; flex-wrap: wrap; gap: 10px; }
.st-color-swatch { width: 32px; height: 32px; border-radius: 50%; cursor: pointer; border: 2px solid transparent; transition: 0.2s; }
.st-color-swatch.active, .st-color-swatch:hover { border-color: white; transform: scale(1.1); }
.st-privacy-stack { display: grid; gap: 10px; }
.st-privacy-card { display: flex; align-items: center; padding: 12px; background: rgba(255,255,255,0.04); border-radius: 12px; cursor: pointer; border: 1px solid transparent; transition: 0.2s; }
.st-privacy-card.active { border-color: #0084ff; background: rgba(0,132,255,0.08); }
.st-privacy-icon { width: 34px; height: 34px; border-radius: 50%; background: #3a3b3c; display: flex; align-items: center; justify-content: center; color: white; font-size: 15px; }

.st-p-footer-overlay-fixed { position: absolute; bottom: 0; left: 0; width: 100%; padding: 20px 15px 30px; background: linear-gradient(transparent, rgba(0,0,0,0.8)); z-index: 1000; }
.st-p-reply-input-box-glass { display: flex; align-items: center; background: rgba(255,255,255,0.1); backdrop-filter: blur(15px); border-radius: 30px; padding: 5px 15px; border: 1px solid rgba(255,255,255,0.15); box-shadow: 0 4px 15px rgba(0,0,0,0.3); }
.st-p-reply-field-minimal { flex-grow: 1; background: transparent; border: none; color: white; padding: 8px; outline: none; font-size: 13px; }
.st-p-emoji-quick-mini { display: flex; gap: 8px; font-size: 16px; cursor: pointer; }
.st-p-viewer-count-bar-mini { width: 100%; padding: 12px; background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); border-radius: 12px; color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 13px; cursor: pointer; transition: 0.2s; }
.st-p-viewer-count-bar-mini:hover { background: rgba(255,255,255,0.25); }

/* SLEEK VIEWERS MODAL */
.st-v-modal-overlay-glass { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 200000; padding: 20px; }
.st-v-modal-card-sleek { width: 100%; max-width: 400px; background: #242526; border-radius: 24px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 25px 50px rgba(0,0,0,0.5); }
.st-v-modal-header-sleek { padding: 20px 25px; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; align-items: center; }
.st-v-modal-body-scroll { max-height: 50vh; overflow-y: auto; padding: 10px 0; }
.st-v-viewer-list { display: grid; }
.st-v-viewer-row { display: flex; align-items: center; padding: 12px 25px; transition: 0.2s; cursor: pointer; }
.st-v-viewer-row:hover { background: rgba(255,255,255,0.03); }
.st-v-viewer-avatar-48 { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; border: 2px solid #0084ff; padding: 2px; }
.st-v-message-btn { background: rgba(0,132,255,0.1); border: none; color: #0084ff; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: 0.2s; }
.st-v-message-btn:hover { background: #0084ff; color: white; transform: scale(1.1); }

@keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.slide-up { animation: slideUp 0.3s ease-out; }
.st-close-circle.sm { width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.1); border: none; color: white; display: flex; align-items: center; justify-content: center; transition: 0.2s; }
.st-close-circle.sm:hover { background: #ff4b2b; transform: rotate(90deg); }

/* CLOSE BUTTON */
.st-close-glass-btn { width: 42px; height: 42px; border-radius: 50%; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.1); color: white; display: flex; align-items: center; justify-content: center; font-size: 24px; cursor: pointer; transition: 0.3s; }
.st-close-glass-btn:hover { background: rgba(255,255,255,0.2); transform: rotate(90deg); color: #ff4b2b; }

.st-p-footer-bar { width: 100%; padding: 15px 0; z-index: 10; flex-shrink: 0; }

@media (max-width: 991px) {
  .st-viewer-sidebar-fixed { display: none; }
}

@media (max-width: 768px) {
  /* CREATOR MOBILE OPTIMIZATION */
  .st-creator-content {
    flex-direction: column-reverse !important;
    height: calc(100vh - 60px) !important;
  }
  .st-creator-preview-area {
    flex: 1 !important;
    height: auto !important;
    padding: 15px !important;
    position: relative !important;
  }
  .st-phone-mockup-frame {
    width: auto !important;
    height: 95% !important;
    max-height: 100% !important;
    aspect-ratio: 9/16 !important;
    border: 3px solid #333 !important;
    border-radius: 16px !important;
  }
  .st-creator-sidebar-glass {
    width: 100% !important;
    min-width: 100% !important;
    height: 120px !important;
    min-height: 120px !important;
    padding: 8px 15px !important;
    border-right: none !important;
    border-top: 1px solid rgba(255,255,255,0.15) !important;
    display: flex !important;
    flex-direction: row !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    gap: 25px !important;
    flex-shrink: 0 !important;
    background: #1c1c1e !important;
  }
  .st-sidebar-section {
    margin-bottom: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    flex-shrink: 0 !important;
  }
  .st-sidebar-section:first-child {
    width: 240px !important;
  }
  .st-sidebar-section:last-child {
    width: auto !important;
  }
  .st-section-title {
    margin-bottom: 6px !important;
    font-size: 10px !important;
    color: #8e8e93 !important;
  }
  .st-color-grid {
    display: flex !important;
    flex-direction: row !important;
    gap: 8px !important;
  }
  .st-color-swatch {
    width: 26px !important;
    height: 26px !important;
  }
  .st-sidebar-section:first-child button {
    margin-top: 6px !important;
    padding: 4px 10px !important;
    font-size: 11px !important;
  }
  .st-creator-header-glass {
    padding: 10px 15px !important;
  }
  .st-creator-header-glass h4 {
    font-size: 16px !important;
  }
  .st-creator-header-glass button:not(.st-close-glass-btn) {
    padding: 6px 12px !important;
    font-size: 12px !important;
  }
  .st-close-glass-btn {
    width: 32px !important;
    height: 32px !important;
    font-size: 18px !important;
    padding: 0 !important;
  }
  .st-privacy-stack {
    display: flex !important;
    flex-direction: row !important;
    gap: 8px !important;
  }
  .st-privacy-card {
    padding: 0 !important;
    margin: 0 !important;
    width: 34px !important;
    height: 34px !important;
    border-radius: 50% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    flex-shrink: 0 !important;
  }
  .st-privacy-icon {
    width: 100% !important;
    height: 100% !important;
    background: transparent !important;
    font-size: 16px !important;
  }
  .st-privacy-card .ms-3 {
    display: none !important;
  }
  .st-font-slider-container {
    right: 15px !important;
    height: 180px !important;
    z-index: 50 !important;
  }

  /* VIEWER MOBILE OPTIMIZATION */
  .st-viewer-overlay {
    flex-direction: column !important;
  }
  .st-viewer-main-content {
    padding: 0 !important;
    overflow: hidden !important;
    justify-content: center !important;
    height: 100vh !important;
    width: 100vw !important;
  }
  .st-player-viewport {
    width: 100vw !important;
    height: 100vh !important;
    max-height: 100vh !important;
    border-radius: 0 !important;
    margin: 0 !important;
  }
  .st-p-card-fixed {
    border-radius: 0 !important;
  }
  .st-p-image-main {
    max-height: 100% !important;
    width: 100% !important;
    object-fit: contain !important;
  }
  .st-p-reply-input-box-glass {
    margin: 0 10px !important;
  }
  
  /* RE-ENABLE AND TUNE NAVIGATION BUTTONS ON MOBILE */
  .st-p-nav {
    display: flex !important;
    position: absolute !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    width: 44px !important;
    height: 44px !important;
    background: rgba(0, 0, 0, 0.45) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    border-radius: 50% !important;
    color: white !important;
    font-size: 24px !important;
    align-items: center !important;
    justify-content: center !important;
    z-index: 10005 !important;
  }
  .st-p-nav.prev {
    left: 12px !important;
  }
  .st-p-nav.next {
    right: 12px !important;
  }
}
</style>
