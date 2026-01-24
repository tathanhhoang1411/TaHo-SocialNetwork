<template>
  <div class="card">
    <div class="card-body">
      <h2>Friends</h2>
      <div class="friend-list-tab mt-2">
        <ul class="nav nav-pills d-flex align-items-center justify-content-left friend-list-items p-0 mb-2">
          <li>
            <a class="nav-link active" data-bs-toggle="pill" href="#pill-all-friends" data-bs-target="#all-friends">All Friends</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-recently-add" data-bs-target="#recently-add">Recently Added</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-closefriends" data-bs-target="#closefriends"> Close friends</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-home" data-bs-target="#home-town"> Home/Town</a>
          </li>
          <li>
            <a class="nav-link" data-bs-toggle="pill" href="#pill-following" data-bs-target="#following">Following</a>
          </li>
        </ul>
        <div class="tab-content">
          <div class="tab-pane fade active show" id="all-friends" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem 
                  v-for="(friend, index) in allFriends" 
                  :key="'all-'+index" 
                  :friend="friend" 
                  @action="handleFriendAction"
                />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="recently-add" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in recentlyAdded" :key="'recent-'+index" :friend="friend" @action="handleFriendAction" />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="closefriends" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in closeFriends" :key="'close-'+index" :friend="friend" @action="handleFriendAction" />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="home-town" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in homeTown" :key="'home-'+index" :friend="friend" @action="handleFriendAction" />
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="following" role="tabpanel">
            <div class="card-body p-0">
              <div class="row">
                <FriendItem v-for="(friend, index) in following" :key="'follow-'+index" :friend="friend" @action="handleFriendAction" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FriendItem from './FriendItem.vue'
import { getFriendList, setFriendStatus, unfriendUser, cancelSendFriend } from '../api/friend'
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'
import { store } from '../store'

export default {
  name: 'ProfileFriends',
  components: {
    FriendItem
  },
  data() {
    return {
      allFriends: [],
      recentlyAdded: [],
      closeFriends: [],
      homeTown: [],
      following: [],
      loading: false,
      currentUserId: null
    }
  },
  mounted() {
    this.getCurrentUserId()
    this.fetchFriends()
  },
  methods: {
    getCurrentUserId() {
        const token = localStorage.getItem('token')
        if (token) {
            try {
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                this.currentUserId = decoded.userId || decoded.nameid || decoded.id
            } catch (e) {}
        }
    },
    async fetchFriends() {
      this.loading = true
      try {
        const res = await getFriendList(0, 100, 2) // status=2: accepted friends
        const friendData = Array.isArray(res) ? res : (res?.data || [])
        
        const friendsWithProfiles = await Promise.all(friendData.map(async (friend) => {
           const sid = friend.senderId || friend.SenderId
           const rid = friend.receiverId || friend.ReceiverId
           const otherId = String(sid) === String(this.currentUserId) ? rid : sid
           try {
             const profileRes = await getUserProfile(otherId)
             if (profileRes?.success && profileRes.data) {
                const u = profileRes.data
                return {
                    id: otherId,
                    name: `${u.firstName || u.FirstName || ''} ${u.lastName || u.LastName || ''}`.trim() || u.username || u.Username || `User ${otherId}`,
                    image: getAvatar(otherId, u.avatar || u.Avatar),
                    friendsCount: u.friendCount || 0
                }
             }
           } catch (e) {}
           return null
        }))
        
        this.allFriends = friendsWithProfiles.filter(f => f !== null)
        this.recentlyAdded = this.allFriends.slice(0, 3)
      } catch (err) {
        console.error('ProfileFriends: Failed to fetch:', err)
      } finally {
        this.loading = false
      }
    },
    async handleFriendAction(action, friend) {
        if (action === 'unfriend') {
            try {
                const friendId = friend.id || friend.userId || friend.UserId || friend.UserID
                const confirmed = await store.showConfirm(`Bạn có chắc chắn muốn huỷ kết bạn với ${friend.name}?`)
                if (!confirmed) return
                
                await unfriendUser(friendId)
                // Remove from local list
                this.allFriends = this.allFriends.filter(f => (f.id || f.userId) !== friendId)
                this.recentlyAdded = this.recentlyAdded.filter(f => (f.id || f.userId) !== friendId)
            } catch (err) {
                store.addNotification('Có lỗi xảy ra khi huỷ kết bạn.', 'error')
            }
        }
    }
  }
}
</script>
