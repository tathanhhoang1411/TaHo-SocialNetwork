<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg animate__animated animate__zoomIn animate__faster">
          <div class="modal-header bg-primary text-white border-0">
            <h5 class="modal-title text-white">Create New Group</h5>
            <button type="button" class="btn-close btn-close-white" @click="$emit('close')"></button>
          </div>
          <div class="modal-body p-4">
            <!-- Group Title -->
            <div class="form-group mb-4">
              <label class="form-label fw-bold mb-2">Group Name</label>
              <input 
                v-model="title" 
                type="text" 
                class="form-control rounded-pill border-2" 
                placeholder="Enter group name..."
                :class="{'is-invalid': errors.title}"
              >
              <div v-if="errors.title" class="invalid-feedback ms-2">{{ errors.title }}</div>
            </div>

            <!-- Member Selection -->
            <div class="form-group member-selection-section">
                <UserSelectionList 
                    :users="friends"
                    :selected-ids="selectedMembers"
                    :loading="loading"
                    title="Chọn thành viên"
                    placeholder="Tìm bạn bè..."
                    @toggle="toggleMember"
                />
              <div v-if="errors.members" class="text-danger font-size-11 mt-2 text-center">{{ errors.members }}</div>
            </div>
          </div>
          <div class="modal-footer border-0 p-4 pt-0">
            <button type="button" class="btn btn-light rounded-pill px-4" @click="$emit('close')">Cancel</button>
            <button 
              type="button" 
              class="btn btn-primary rounded-pill px-4 shadow-primary" 
              :disabled="submitting || !isValid" 
              @click="handleCreate"
            >
              <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
              Create Group
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import { getFriendList } from '../api/friend'
import { createGroupChat } from '../api/chat'
import { getAvatar } from '../utils/avatar'
import { store } from '../store'
import UserSelectionList from './UserSelectionList.vue'

const props = defineProps({
  show: Boolean
})

const emit = defineEmits(['close', 'success'])

const openChatPopup = inject('openChat')

const title = ref('')
const searchQuery = ref('')
const friends = ref([])
const selectedMembers = ref([])
const loading = ref(false)
const submitting = ref(false)
const errors = ref({ title: '', members: '' })

const isValid = computed(() => {
    return title.value.trim().length > 0 && selectedMembers.value.length >= 1
})

const filteredFriends = computed(() => {
  if (!searchQuery.value) return friends.value
  const q = searchQuery.value.toLowerCase()
  return friends.value.filter(f => 
    f.name.toLowerCase().includes(q)
  )
})

onMounted(async () => {
    fetchFriends()
})

const getCurrentUserId = () => {
    try {
        const token = localStorage.getItem('token')
        if (!token) return null
        const base64Url = token.split('.')[1]
        const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
        return decoded.userId || decoded.nameid || decoded.sub || decoded.id || decoded.UserID || decoded.Id;
    } catch (e) { return null }
}

const fetchFriends = async () => {
    loading.value = true
    const myId = getCurrentUserId()
    try {
        const { getUserProfile } = await import('../api/auth')
        const res = await getFriendList(0, 100, 2) // Status 2 is Accepted
        const data = Array.isArray(res) ? res : (res.data || res.success && res.data || [])
        
        console.log('[CreateGroupModal] Raw friendships count:', data.length)

        const profiles = await Promise.all(data.map(async (item) => {
            const sid = item.senderId || item.SenderId
            const rid = item.receiverId || item.ReceiverId
            const otherId = String(sid) === String(myId) ? rid : sid
            
            if (!otherId) return null

            try {
                const profileRes = await getUserProfile(otherId)
                const u = profileRes.data || profileRes
                if (u && (u.userId || u.id)) {
                    return {
                        id: otherId,
                        name: `${u.firstName || u.FirstName || ''} ${u.lastName || u.LastName || ''}`.trim() || u.username || u.Username || `User ${otherId}`,
                        username: u.username || u.Username || 'user',
                        avatar: u.avatar || u.Avatar
                    }
                }
            } catch (e) {
                console.error(`[CreateGroupModal] Failed to fetch profile for ${otherId}`, e)
            }
            return null
        }))

        friends.value = profiles.filter(p => p !== null)
        console.log('[CreateGroupModal] Mapped Friends with profiles:', friends.value.length)
    } catch (err) {
        console.error('Failed to fetch friends:', err)
    } finally {
        loading.value = false
    }
}



const toggleMember = (user) => {
    // Determine ID whether passed as full object or just ID (compatibility)
    const id = user.id || user
    const idx = selectedMembers.value.indexOf(id)
    if (idx > -1) {
        selectedMembers.value.splice(idx, 1)
    } else {
        selectedMembers.value.push(id)
    }
    errors.value.members = ''
}

const isMemberSelected = (id) => selectedMembers.value.includes(id)

const handleCreate = async () => {
    if (!isValid.value) return

    try {
        console.log('[CreateGroupModal] Creating group:', title.value)
        const res = await createGroupChat({
            title: title.value,
            memberIds: selectedMembers.value
        })
        console.log('[CreateGroupModal] Result:', res)

        // Check for direct object (has id) OR success flag OR data wrapper
        const isActuallySuccessful = (res && res.success !== false) && 
                                    ((res.id) || (res.success) || (res.data) || (res.message && (res.conversation || res.id)))

        if (isActuallySuccessful) {
            console.log('[CreateGroupModal] Success! Triggering notification and fetch.')
            
            // Show server message if present, otherwise default
            const successMsg = res.message || 'Group created successfully!'
            store.addNotification(successMsg, res.message ? 'info' : 'success')
            
            await store.fetchConversations()
            
            // Resolve the group/conversation data to open
            const groupData = res.conversation || res.data || res
            
            // Immediately open the chat box for the new/existing group
            if (openChatPopup && (groupData.id || groupData.conversationId)) {
                openChatPopup(groupData)
            }

            emit('success', groupData)
            emit('close')
            
            // Reset fields
            title.value = ''
            selectedMembers.value = []
        } else {
            // FAILURE: Modal stays open, no chat popup
            console.warn('[CreateGroupModal] Success check failed or explicitly unsuccessful', res)
            const errorMsg = res.message || 'Failed to create group'
            store.addNotification(errorMsg, 'error')
        }
    } catch (err) {
        console.error('[CreateGroupModal] Error:', err)
        const msg = err.response?.data?.message || err.response?.data?.title || err.message || 'Failed to create group'
        store.addNotification(msg, 'error')
    } finally {
        submitting.value = false
    }
}
</script>

<style scoped>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.5); /* Neutral overlay */
    backdrop-filter: blur(5px);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-dialog {
    width: 100%;
    max-width: 460px;
    margin: 1.5rem auto;
    z-index: 10000;
}

.modal-content {
    background: var(--card-bg);
    border: 1px solid var(--border-color) !important;
    border-radius: 24px !important;
    overflow: hidden;
    color: var(--text-main);
    box-shadow: 0 10px 30px rgba(0,0,0,0.15);
}

.modal-title {
    font-weight: 800;
    font-size: 1.15rem;
    letter-spacing: -0.5px;
    color: white !important; /* Header always has brand bg, so text is white */
}

/* Form Styling */
.letter-spacing-1 { letter-spacing: 1px; }

.form-control-modern {
    background: var(--body-bg) !important;
    border: 1px solid var(--border-color) !important;
    border-radius: 12px !important;
    padding: 12px 16px;
    color: var(--text-main) !important;
    transition: all 0.3s ease;
}

.form-control-modern:focus {
    background: var(--card-bg) !important;
    border-color: var(--bs-primary) !important;
    box-shadow: 0 0 0 4px rgba(var(--bs-primary-rgb), 0.15) !important;
}

/* Premium Search Box */
.search-box-container {
    position: relative;
    display: flex;
    align-items: center;
}

.search-icon {
    position: absolute;
    left: 14px;
    color: var(--text-muted);
    font-size: 18px;
}

.search-input {
    width: 100%;
    background: var(--body-bg);
    border: 1px solid var(--border-color);
    border-radius: 14px;
    padding: 12px 12px 12px 42px;
    color: var(--text-main);
    font-size: 14px;
    outline: none;
    transition: all 0.2s ease;
}

.search-input:focus {
    border-color: var(--bs-primary);
    background: var(--card-bg);
    box-shadow: 0 4px 12px rgba(var(--bs-primary-rgb), 0.1);
}

/* Friend List Styling */
.friend-list-wrapper {
    max-height: 320px;
    overflow-y: auto;
    padding-right: 4px;
}

.friend-row {
    background: transparent;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid transparent;
}

.friend-row:hover {
    background: var(--body-bg);
}

.row-active {
    background: rgba(var(--bs-primary-rgb), 0.08) !important;
    border-color: rgba(var(--bs-primary-rgb), 0.1) !important;
}

.rounded-12 { border-radius: 12px; }
.avatar-45 { width: 45px; height: 45px; object-fit: cover; }

/* Custom Checkbox (Right Aligned) */
.custom-checkbox {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    background: var(--card-bg);
}

.custom-checkbox.checked {
    background: var(--bs-primary);
    border-color: var(--bs-primary);
    transform: scale(1.05);
}

.custom-checkbox i {
    color: white;
    font-size: 14px;
}

/* Scrollbar Integration */
.custom-scrollbar::-webkit-scrollbar {
    width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: var(--text-muted);
}

.modal-footer .btn {
    font-weight: 600;
    transition: all 0.3s;
}

.shadow-primary {
    box-shadow: 0 8px 15px rgba(var(--bs-primary-rgb), 0.25);
}

/* Text Colors override for scoped dark mode logic just in case */
.text-main { color: var(--text-main); }
</style>
