<template>
  <div class="container group-settings-wrapper py-0">
    <div class="row h-100 m-0">
      <div class="col-lg-12 h-100 p-0">
        <div class="card shadow-sm border h-100 d-flex flex-column mb-0 overflow-hidden">
          <div class="card-header d-flex justify-content-between align-items-center bg-transparent border-bottom py-3 px-4 flex-shrink-0 title-bg-none">
            <div class="header-title">
              <h4 class="card-title text-primary mb-0 fw-600"><i class="ri-settings-3-line me-2"></i>Group Settings</h4>
            </div>
            <div class="d-flex gap-2">
                <button class="btn btn-outline-danger btn-sm px-3" @click="handleLeaveGroup">
                    <i class="ri-logout-box-line me-1"></i> Leave Group
                </button>
                <button class="btn btn-outline-primary btn-sm px-3" @click="$router.back()">
                    <i class="ri-arrow-left-line me-1"></i> Back
                </button>
            </div>
          </div>
          <div class="card-body pt-0 px-3 pb-2 d-flex flex-column flex-grow-1 min-h-0 overflow-hidden bg-transparent">
            <div v-if="loading" class="text-center py-5 flex-grow-1">
              <div class="spinner-border text-primary" role="status"></div>
            </div>
            <div v-else-if="!group" class="text-center py-5 text-secondary flex-grow-1">
              <i class="ri-error-warning-line font-size-32 d-block mb-3"></i>
              <h5 class="mb-0">Group information not found</h5>
            </div>
            <div v-else class="row settings-row g-4 flex-grow-1 overflow-hidden">
              <!-- Left Column: Rename & Current Members -->
              <div class="col-lg-7 d-flex flex-column min-h-0 flex-grow-1 overflow-hidden px-2">
                <div class="card shadow-none border bg-transparent flex-grow-1 d-flex flex-column mb-0 overflow-hidden">
                  <div class="card-header bg-transparent border-bottom py-3 d-flex align-items-center justify-content-between title-bg-none">
                    <h5 class="mb-0 fw-600">General Information</h5>
                    <div class="d-flex gap-2 align-items-center flex-grow-1 justify-content-end ms-lg-4 settings-rename-wrap">
                      <i class="ri-edit-line text-secondary font-size-18" title="Group Name"></i>
                      <input v-model="newGroupName" type="text" class="form-control form-control-sm font-size-14" placeholder="Enter group name...">
                      <button class="btn btn-primary btn-sm px-3 shadow-sm text-nowrap" @click="handleRename" :disabled="!newGroupName.trim() || renaming">
                        <span v-if="!renaming">Save</span>
                        <i v-else class="ri-loader-4-line rotating"></i>
                      </button>
                    </div>
                  </div>

                  <div class="card-header bg-transparent border-bottom border-top py-3 title-bg-none">
                    <h5 class="mb-0 fw-600">Current Members <span class="badge bg-soft-primary text-primary ms-1 rounded-pill">{{ group.participants ? group.participants.length : 0 }}</span></h5>
                  </div>
                  <div class="card-body p-2 flex-grow-1 overflow-auto custom-scrollbar bg-soft-light d-flex flex-column flex-basis-0">
                    <div class="row g-2 m-0 mt-1">
                      <div v-for="p in group.participants" :key="p.id" class="col-12">
                        <div class="member-item-premium d-flex align-items-center p-3 bg-white border rounded shadow-sm hover-shadow transition-all">
                          <div class="position-relative">
                            <img :src="getAvatarUrl(resolveId(p), resolveAvatar(p))" class="rounded-circle avatar-50 border me-3 cursor-pointer" @click="goToProfile(resolveId(p))">
                            <span :class="['avatar-status', 'border', 'border-white', 'rounded-circle', store.isUserOnline(resolveId(p)) ? 'bg-success' : 'bg-secondary']"></span>
                          </div>
                          <div class="flex-grow-1 overflow-hidden">
                            <h6 class="mb-0 text-truncate font-size-15 fw-600 cursor-pointer hover-text-primary" @click="goToProfile(resolveId(p))">{{ resolveName(p) }}</h6>
                            
                            <!-- Actions Row: Friendship & Remove (Moved below name) -->
                            <div class="d-flex align-items-center gap-2 mt-1">
                               <!-- Friendship Actions -->
                               <div class="friend-actions d-flex gap-2" v-if="String(resolveId(p)) !== String(currentUserId)">
                                  <button v-if="getFriendshipStatus(resolveId(p)) === 'friend'" 
                                          class="btn btn-soft-danger d-flex align-items-center justify-content-center p-0 rounded-circle" 
                                          style="width: 28px; height: 28px;"
                                          @click="handleFriendAction('unfriend', resolveId(p))"
                                          title="Unfriend">
                                      <i class="ri-user-unfollow-line font-size-14"></i>
                                  </button>
                                  
                                  <button v-if="getFriendshipStatus(resolveId(p)) === 'sent'" 
                                          class="btn btn-soft-secondary d-flex align-items-center justify-content-center p-0 rounded-circle" 
                                          style="width: 28px; height: 28px;"
                                          @click="handleFriendAction('cancel', resolveId(p))"
                                          title="Cancel Request">
                                      <i class="ri-close-line font-size-16"></i>
                                  </button>
                                          
                                  <template v-if="getFriendshipStatus(resolveId(p)) === 'incoming'">
                                      <button class="btn btn-soft-primary d-flex align-items-center justify-content-center p-0 rounded-circle" 
                                              style="width: 28px; height: 28px;"
                                              @click="handleFriendAction('accept', resolveId(p))"
                                              title="Accept Request">
                                          <i class="ri-check-line font-size-16"></i>
                                      </button>
                                      <button class="btn btn-soft-light d-flex align-items-center justify-content-center p-0 rounded-circle" 
                                              style="width: 28px; height: 28px;"
                                              @click="handleFriendAction('reject', resolveId(p))"
                                              title="Reject Request">
                                          <i class="ri-close-line font-size-16"></i>
                                      </button>
                                  </template>
                                  
                                  <button v-if="getFriendshipStatus(resolveId(p)) === 'none'" 
                                          class="btn btn-soft-primary d-flex align-items-center justify-content-center p-0 rounded-circle" 
                                          style="width: 28px; height: 28px;"
                                          @click="handleFriendAction('add', resolveId(p))"
                                          title="Add Friend">
                                      <i class="ri-user-add-line font-size-14"></i>
                                  </button>
                               </div>

                               <div class="vr bg-light mx-1" style="height: 16px;" v-if="String(resolveId(p)) !== String(currentUserId)"></div>

                               <!-- Remove Member Button -->
                               <button v-if="String(resolveId(p)) !== String(currentUserId)" 
                                       class="btn btn-soft-danger d-flex align-items-center justify-content-center p-0 rounded-circle" 
                                       style="width: 28px; height: 28px;"
                                       @click="confirmRemove(p)"
                                       title="Remove from Group">
                                  <i class="ri-delete-bin-7-line font-size-14"></i>
                               </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Column: Add New Members -->
              <div class="col-lg-5 d-flex flex-column min-h-0 flex-grow-1 overflow-hidden px-2">
                <div class="card shadow-none border bg-transparent flex-grow-1 d-flex flex-column mb-0 overflow-hidden">
                  <div class="card-header bg-transparent border-bottom py-3 title-bg-none">
                    <h5 class="mb-0 fw-600">Add New Members</h5>
                  </div>
                  <div class="card-body p-3 d-flex flex-column flex-grow-1 min-h-0 overflow-hidden flex-basis-0">
                    <div class="search-box-premium mb-3 position-relative flex-shrink-0">
                      <input v-model="searchQuery" type="text" class="form-control ps-5 font-size-14" placeholder="Search friends to add...">
                      <i class="ri-search-2-line position-absolute top-50 translate-middle-y start-0 ms-3 opacity-50 font-size-18"></i>
                    </div>

                    <div class="friends-selection-list flex-grow-1 overflow-auto custom-scrollbar border rounded mb-2 bg-white p-1 flex-basis-0">
                      <div v-if="loadingFriends" class="text-center py-5">
                        <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
                        <p class="mt-2 font-size-12 text-secondary">Loading friends...</p>
                      </div>
                      
                      <div v-else-if="filteredFriends.length === 0" class="text-center text-secondary py-5">
                        <i class="ri-user-search-line font-size-32 d-block mb-2 opacity-10"></i>
                        <span class="font-size-13">No friends available to add</span>
                      </div>
 
                      <div v-else v-for="friend in filteredFriends" :key="friend.id" 
                           class="friend-selection-item d-flex align-items-center p-2 mb-1 rounded cursor-pointer transition-all border-bottom border-light"
                           :class="{'selected-friend-active': selectedFriendIds.includes(friend.id || friend.userId)}"
                           @click="toggleFriendSelection(friend.id || friend.userId)">
                        <div class="position-relative me-2">
                          <img :src="getAvatarUrl(friend.id || friend.userId, friend.avatar)" class="rounded-circle avatar-35 border">
                        </div>
                        <div class="flex-grow-1">
                          <div class="font-size-14 fw-500">{{ resolveName(friend) }}</div>
                        </div>
                        <div class="selection-check ms-2">
                          <i :class="selectedFriendIds.includes(friend.id || friend.userId) ? 'ri-checkbox-circle-fill text-primary shadow-sm scale-in' : 'ri-checkbox-blank-circle-line text-light'" class="font-size-22"></i>
                        </div>
                      </div>
                    </div>

                    <button class="btn btn-primary w-100 shadow-sm d-flex align-items-center justify-content-center gap-2 py-2 fw-600 transition-all active-scale" 
                            @click="handleAddMembers" :disabled="selectedFriendIds.length === 0 || adding">
                       <i class="ri-user-add-line"></i>
                       Add to Group <span v-if="selectedFriendIds.length > 0" class="ms-1 badge bg-white text-primary rounded-pill">{{ selectedFriendIds.length }}</span>
                       <i v-if="adding" class="ri-loader-4-line rotating ms-1"></i>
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
</template>

<script>
import { getConversations, renameGroup, addMemberToGroup, removeMemberFromGroup, leaveGroup } from '../api/chat'
import { getFriendList, sendFriendRequest, confirmFriendRequest, deleteFriend, cancelSendFriend, getSentFriendList, getIncomingFriendList } from '../api/friend'
import { getUserProfile, getBulkProfiles } from '../api/auth'
import { getAvatar } from '../utils/avatar'
import { store } from '../store'

export default {
  name: 'GroupSettings',
  data() {
    return {
      group: null,
      loading: true,
      renaming: false,
      adding: false,
      newGroupName: '',
      searchQuery: '',
      friends: [],
      sentRequests: [],
      incomingRequests: [],
      loadingFriends: false,
      selectedFriendIds: [],
      currentUserId: null
    }
  },
  computed: {
    store() {
      return store
    },
    filteredFriends() {
      const q = this.searchQuery.toLowerCase().trim()
      const existingMemberIds = new Set((this.group?.participants || []).map(p => String(p.id || p.userId).toLowerCase()))
      
      return this.friends.filter(f => {
        const fid = String(f.id || f.userId || f.Id).toLowerCase()
        const isAlreadyMember = existingMemberIds.has(fid)
        
        if (isAlreadyMember) return false
        
        if (!q) return true // Show all non-members if search is empty
        
        const searchAgainst = [
            f.name, 
            f.displayName, 
            f.username, 
            f.userName, 
            f.fullName,
            f.firstName,
            f.lastName,
            f.FirstName,
            f.LastName
        ].filter(v => !!v).map(v => v.toLowerCase())
        
        return searchAgainst.some(name => name.includes(q))
      })
    }
  },
  watch: {
    '$route.params.id': {
        handler: 'initData',
        immediate: false
    }
  },
  async mounted() {
    this.getCurrentUserId()
    await this.initData()
  },
  methods: {
    async initData() {
        this.loading = true
        // Reset state for new group
        this.group = null
        this.friends = []
        this.selectedFriendIds = []
        
        // Fail-safe: stop spinning after 5 seconds no matter what
        const loadingTimer = setTimeout(() => {
          if (this.loading) this.loading = false
        }, 5000)

        try {
          await this.fetchGroupInfo()
          await this.fetchFriends()
        } catch (err) {
          console.error('Data initialization failed:', err)
        } finally {
          this.loading = false
          clearTimeout(loadingTimer)
          console.log('[GroupSettings] Data Initialized. ID:', this.$route.params.id)
        }
    },
    getCurrentUserId() {
        const token = localStorage.getItem('token')
        if (!token) return
        try {
            const base64Url = token.split('.')[1]
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            const decoded = JSON.parse(atob(base64))
            this.currentUserId = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded.nameId || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
        } catch (e) { }
    },
    async fetchGroupInfo(forceRefresh = false) {
      const groupId = String(this.$route.params.id)
      
      // 1. Try finding in store first (if not forcing refresh)
      if (!forceRefresh && store.conversations && store.conversations.length > 0) {
        const found = store.conversations.find(c => String(c.id) === groupId || String(c.conversationId) === groupId)
        if (found) {
          this.group = JSON.parse(JSON.stringify(found)) // Clone to avoid direct mutation
          this.newGroupName = found.name
          await this.enrichParticipantNames()
          return
        }
      }

      // 2. Fetch from API if not in store
      try {
        const res = await getConversations(0, 100)
        const conversations = Array.isArray(res) ? res : (res.data || (res.success && res.data) || [])
        
        const found = conversations.find(c => String(c.id) === groupId || String(c.conversationId) === groupId)
        if (found) {
          this.group = found
          this.newGroupName = found.name || found.title
          await this.enrichParticipantNames()
        }
      } catch (err) {
        console.error('Fetch group failed:', err)
      }
    },
    async fetchFriends() {
      try {
        this.loadingFriends = true
        const res = await getFriendList()
        const rawList = Array.isArray(res) ? res : (res.data || (res.success && res.data) || [])
        
        // Fetch Sent and Incoming requests for relationship mapping
        const [sent, incoming] = await Promise.all([
            getSentFriendList().catch(() => []),
            getIncomingFriendList().catch(() => [])
        ])
        this.sentRequests = Array.isArray(sent) ? sent : (sent.data || [])
        this.incomingRequests = Array.isArray(incoming) ? incoming : (incoming.data || [])

        // Enrichment: Fetch full profiles for friends because the list often only returns limited info/IDs
        const enriched = await Promise.all(rawList.map(async (item) => {
            try {
                // Determine the correct friend ID from the relationship object
                // In this API, it's often senderId/receiverId vs our currentUserId
                const friendId = String(item.senderId || item.SenderId) === String(this.currentUserId) 
                    ? (item.receiverId || item.ReceiverId) 
                    : (item.senderId || item.SenderId)
                
                if (!friendId) return null

                // Fetch full profile to get name and avatar
                const profileRes = await getUserProfile(friendId)
                const u = profileRes.data || profileRes
                if (u && (u.userId || u.id)) {
                    return {
                        ...item,
                        id: friendId,
                        userId: friendId,
                        name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || u.userName || 'User',
                        avatar: u.avatar || u.Avatar
                    }
                }
                return { ...item, id: friendId, userId: friendId }
            } catch (e) {
                return item
            }
        }))
        
        this.friends = enriched.filter(p => !!p)
      } catch (err) {
        console.error('[GroupSettings] Fetch friends failed:', err)
        this.friends = []
      } finally {
        this.loadingFriends = false
      }
    },
    async handleRename() {
      if (!this.newGroupName.trim() || this.newGroupName === this.group?.name) return
      this.renaming = true
      try {
        const gid = this.group.id || this.group.conversationId
        await renameGroup(gid, this.newGroupName.trim())
        if (this.group) this.group.name = this.newGroupName.trim()
        
        // Match name in global store too
        const storeConv = store.conversations.find(c => String(c.id) === String(gid))
        if (storeConv) storeConv.name = this.newGroupName.trim()
        
        store.addNotification('Group renamed successfully', 'success')
      } catch (err) {
        store.addNotification('Failed to rename group', 'error')
      } finally {
        this.renaming = false
      }
    },
    toggleFriendSelection(id) {
      const idx = this.selectedFriendIds.indexOf(id)
      if (idx > -1) this.selectedFriendIds.splice(idx, 1)
      else this.selectedFriendIds.push(id)
    },
    async handleAddMembers() {
      if (this.selectedFriendIds.length === 0) return
      this.adding = true
      try {
        const groupId = this.group.id || this.group.conversationId
        for (const uid of this.selectedFriendIds) {
          await addMemberToGroup(groupId, uid)
        }
        store.addNotification('Members added successfully', 'success')
        this.selectedFriendIds = []
        // Refresh both lists to sync UI state
        await Promise.all([
          this.fetchGroupInfo(true),
          this.fetchFriends()
        ])
        
        // Also refresh global store to sync everywhere (sidebar, popups)
        store.fetchConversations()
      } catch (err) {
        store.addNotification('Failed to add members', 'error')
      } finally {
        this.adding = false
      }
    },
    async confirmRemove(member) {
      const name = this.resolveName(member)
      const userId = this.resolveId(member)
      
      if (!userId) {
          console.error('[GroupSettings] Cannot resolve ID for member removal:', member)
          store.addNotification('Cannot identify this member', 'error')
          return
      }

      const confirmed = await store.showConfirm(`Are you sure you want to remove ${name} from the group?`, 'Remove Member')
      if (confirmed) {
        this.handleRemove(userId)
      }
    },
    async handleRemove(userId) {
      try {
        console.log('[GroupSettings] Initiating member removal for userId:', userId)
        const groupId = this.group.id || this.group.conversationId
        await removeMemberFromGroup(groupId, userId)
        store.addNotification('Member removed successfully', 'success')
        
        // Refresh both lists to sync UI state
        await Promise.all([
          this.fetchGroupInfo(true),
          this.fetchFriends()
        ])
        
        // Sync global store
        store.fetchConversations()
      } catch (err) {
        console.error('[GroupSettings] Remove member failed:', err)
        const msg = err.response?.data?.message || err.message || 'Failed to remove member'
        store.addNotification(msg, 'error')
      }
    },
    async handleLeaveGroup() {
        const gid = this.group.id || this.group.conversationId
        const confirmed = await store.showConfirm(`Bạn có chắc chắn muốn rời khỏi nhóm "${this.group.name}" không?`, 'Rời nhóm')
        if (confirmed) {
            try {
                await leaveGroup(gid)
                store.addNotification('Bạn đã rời khỏi nhóm thành công', 'success')
                // Sync global store
                await store.fetchConversations()
                // Redirect to dashboard where chat popups are active
                this.$router.push('/')
            } catch (err) {
                console.error('[GroupSettings] Leave group failed:', err)
                store.addNotification('Không thể rời khỏi nhóm', 'error')
            }
        }
    },
    getAvatarUrl(id, path) {
      return getAvatar(id, path)
    },
    resolveId(obj) {
      if (!obj) return null
      const target = obj.user || obj.User || obj.friend || obj.Friend || obj
      return target.id || target.userId || target.UserId || target.Id
    },
    resolveAvatar(obj) {
      if (!obj) return null
      const target = obj.user || obj.User || obj.friend || obj.Friend || obj
      return target.avatar || target.Avatar
    },
    resolveName(obj) {
      if (!obj) return 'Unknown User'
      
      const target = obj.user || obj.User || obj.friend || obj.Friend || obj
      
      const firstName = target.firstName || target.FirstName || ''
      const lastName = target.lastName || target.LastName || ''
      const fullName = (firstName + ' ' + lastName).trim()
      
      if (fullName) return fullName

      const name = target.name || target.displayName || target.DisplayName || target.fullName || target.FullName || 
                   target.username || target.userName || target.Username || target.UserName
      
      const id = this.resolveId(obj)
      return name || (id ? `User ${id}` : 'Member')
    },
    async enrichParticipantNames() {
      if (!this.group || !this.group.participants || this.group.participants.length === 0) return
      
      const missingNameIds = this.group.participants
        .filter(p => !p.firstName && !p.lastName && !p.FirstName && !p.LastName)
        .map(p => this.resolveId(p))
        .filter(id => id)

      if (missingNameIds.length === 0) return

      try {
        const res = await getBulkProfiles(missingNameIds)
        if (res && res.success && Array.isArray(res.data)) {
          const profileMap = {}
          res.data.forEach(u => { profileMap[u.userId || u.id || u.UserId] = u })
          
          this.group.participants.forEach(p => {
            const id = this.resolveId(p)
            const u = profileMap[id]
            if (u) {
              p.firstName = u.firstName || u.FirstName || ''
              p.lastName = u.lastName || u.LastName || ''
              p.username = u.username || u.Username || p.username
              p.avatar = u.avatar || u.Avatar || p.avatar
            }
          })
        }
      } catch (e) {
        console.error('[GroupSettings] Participant bulk enrichment failed:', e)
      }
    },
    async enrichFriendNames() {
      if (!this.friends || this.friends.length === 0) return
      
      // Bulk enrichment for friends that don't have names
      const missingNameIds = this.friends
        .filter(f => !f.firstName && !f.lastName)
        .map(f => f.id)
      
      if (missingNameIds.length === 0) return

      try {
        const res = await getBulkProfiles(missingNameIds)
        if (res && res.success && Array.isArray(res.data)) {
          const profileMap = {}
          res.data.forEach(u => { profileMap[u.userId] = u })
          
          this.friends.forEach(f => {
            const u = profileMap[f.id]
            if (u) {
              f.firstName = u.firstName || u.FirstName || ''
              f.lastName = u.lastName || u.LastName || ''
              f.username = u.username || u.Username || f.username
              f.name = this.resolveName(f)
            }
          })
        }
      } catch (e) {
        console.error('[GroupSettings] Bulk enrichment failed:', e)
      }
    },
    getFriendshipStatus(userId) {
        if (!userId || String(userId) === String(this.currentUserId)) return 'self'
        
        const isFriend = this.friends.some(f => String(f.id || f.userId) === String(userId))
        if (isFriend) return 'friend'
        
        const isSent = this.sentRequests.some(r => String(r.receiverId || r.ReceiverId) === String(userId))
        if (isSent) return 'sent'
        
        const isIncoming = this.incomingRequests.some(r => String(r.senderId || r.SenderId) === String(userId))
        if (isIncoming) return 'incoming'
        
        return 'none'
    },
    async handleFriendAction(action, userId) {
        try {
            switch(action) {
                case 'add':
                    await sendFriendRequest(userId)
                    store.addNotification('Friend request sent', 'success')
                    break
                case 'unfriend':
                    if (confirm('Are you sure you want to unfriend this user?')) {
                        await deleteFriend(userId)
                        store.addNotification('Unfriended successfully', 'success')
                    }
                    break
                case 'cancel':
                    await cancelSendFriend(userId)
                    store.addNotification('Request cancelled', 'success')
                    break
                case 'accept':
                    // Need the request ID for confirmation usually, but confirmFriendRequest takes userId in some APIs
                    // Check friend.js: confirmFriendRequest takes "id" which might be requestId or userId
                    // Usually it's the requestId. Let's find it.
                    const req = this.incomingRequests.find(r => String(r.senderId || r.SenderId) === String(userId))
                    const reqId = req ? (req.id || req.requestId || req.Id) : userId
                    await confirmFriendRequest(reqId)
                    store.addNotification('Friend request accepted', 'success')
                    break
                case 'reject':
                    // Using deleteFriend or setStatus=0 for rejection
                    await deleteFriend(userId)
                    store.addNotification('Request rejected', 'success')
                    break
            }
            await this.fetchFriends() // Refresh states
        } catch (err) {
            console.error('Friend action failed:', err)
            store.addNotification('Action failed', 'error')
        }
    },
    goToProfile(id) {
       this.$router.push(`/profile/${id}`)
    }
  }
}
</script>

<style scoped>
.fw-600 { font-weight: 600; }
.fw-500 { font-weight: 500; }
.rotating { animation: rotate 1s linear infinite; display: inline-block; }
@keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.transition-all { transition: all 0.2s ease-in-out; }
.cursor-pointer { cursor: pointer; }

/* Premium Member Item */
.member-item-premium {
    border-color: #f0f0f0 !important;
}
.member-item-premium:hover {
    background-color: #f8fbff !important;
    border-color: #d0e1ff !important;
    transform: translateY(-1px);
}
.hover-text-primary:hover { color: var(--bs-primary) !important; }

/* Status Dot */
.avatar-status {
    position: absolute;
    bottom: 2px;
    right: 15px;
    width: 12px;
    height: 12px;
}

/* Remove Button */
.action-btn-remove {
    width: 30px;
    height: 30px;
    background: #fff5f5;
}
.action-btn-remove:hover {
    background: #ffe5e5;
    transform: scale(1.1);
}

/* Friend Selection Item */
.friend-selection-item {
    border-bottom: 1px solid #f8f9fa !important;
}
.friend-selection-item:hover {
    background-color: #f0f4ff;
}
.selected-friend-active {
    background-color: #eef4ff !important;
    border-left: 3px solid var(--bs-primary) !important;
}

/* Animations */
.scale-in { animation: scaleIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
@keyframes scaleIn { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }

.active-scale:active { transform: scale(0.98); }

/* Friendship Buttons - Soft Style */
.btn-soft-primary { background-color: rgba(80, 181, 255, 0.1); color: #50b5ff; }
.btn-soft-primary:hover { background-color: #50b5ff; color: #fff; }

.btn-soft-danger { background-color: rgba(246, 95, 95, 0.1); color: #f65f5f; }
.btn-soft-danger:hover { background-color: #f65f5f; color: #fff; }

.btn-soft-secondary { background-color: rgba(108, 117, 125, 0.1); color: #6c757d; }
.btn-soft-secondary:hover { background-color: #6c757d; color: #fff; }

.btn-soft-light { background-color: rgba(233, 236, 239, 0.5); color: #212529; }
.btn-soft-light:hover { background-color: #e9ecef; }

.btn-xs { padding: 2px 8px; font-size: 10px; border-radius: 4px; }

/* Layout Shift */
.mt-n4 { margin-top: -2.5rem !important; }
.mt-n1 { margin-top: -1.5rem !important; }
.mt-n2 { margin-top: -0.5rem !important; }

/* No-Scroll Layout Logic */
.group-settings-wrapper {
    height: calc(100vh - 120px);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding-bottom: 5px !important;
}

.flex-basis-0 {
    flex-basis: 0;
}

.title-bg-none, 
.title-bg-none > *:not(button):not(.btn) {
    background-color: transparent !important;
    background: transparent !important;
}

/* Custom Scrollbar */
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #d1d9e6; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #adb5bd; }

/* Global Grid Overrides */
.settings-row {
    margin: 0;
    height: 100%;
}

.avatar-45 { width: 45px; height: 45px; object-fit: cover; }
.avatar-50 { width: 50px; height: 50px; object-fit: cover; }
.avatar-35 { width: 35px; height: 35px; object-fit: cover; }

.bg-soft-primary { background-color: rgba(80, 181, 255, 0.1) !important; }
.bg-soft-light { background-color: #f9fbff !important; }

.min-h-0 { min-height: 0; }

@media (max-width: 991px) {
    .group-settings-wrapper {
        height: auto !important;
        min-height: 100vh;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        padding: 5px !important;
        display: block !important;
    }
    .group-settings-wrapper .h-100 {
        height: auto !important;
    }
    .group-settings-wrapper .min-h-0 {
        min-height: unset !important;
    }
    .group-settings-wrapper .overflow-hidden {
        overflow: visible !important;
    }
    .group-settings-wrapper .flex-basis-0 {
        flex-basis: auto !important;
        height: auto !important;
        min-height: 250px !important;
        flex-grow: 1 !important;
    }
    .friends-selection-list {
        min-height: 300px !important;
        max-height: 450px;
        flex-grow: 1 !important;
        height: auto !important;
        display: block !important;
    }
    .group-settings-wrapper .row {
        height: auto !important;
        display: block !important;
        margin: 0 !important;
    }
    .group-settings-wrapper .col-lg-7,
    .group-settings-wrapper .col-lg-5,
    .group-settings-wrapper .col-lg-12 {
        display: block !important;
        width: 100% !important;
        padding: 0 !important;
        max-width: 100% !important;
        flex: 0 0 100% !important;
        margin-bottom: 15px;
    }
    .group-settings-wrapper .card {
        margin-bottom: 20px !important;
        height: auto !important;
        border-radius: 12px !important;
        display: flex !important;
        flex-direction: column !important;
    }
    .group-settings-wrapper .card-body {
        height: auto !important;
        flex: 1 1 auto !important;
    }
    .settings-rename-wrap {
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-top: 10px;
        flex-wrap: wrap;
        justify-content: flex-start !important;
    }
    .settings-rename-wrap input {
        flex: 1;
        min-width: 150px;
    }
    .card-header.d-flex {
        flex-wrap: wrap;
    }
}
</style>
