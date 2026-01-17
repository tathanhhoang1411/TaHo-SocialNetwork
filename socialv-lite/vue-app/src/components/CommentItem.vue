<template>
  <li class="d-flex mb-3">
    <div class="user-img">
        <a :href="'/search-result/' + comment.userId" @click.prevent="goToProfile">
            <img :src="getAvatar(authorAvatar)" alt="userimg" class="avatar-35 rounded-circle img-fluid">
        </a>
    </div>
    <div class="comment-data-block ms-3">
        <div class="d-flex align-items-baseline">
            <h6 class="mb-1 me-2">
                <a :href="'/search-result/' + comment.userId" @click.prevent="goToProfile" class="text-dark">{{ authorName || 'User' }}</a>
            </h6>
            <span class="text-muted" style="font-size: 11px;">{{ formatTime(comment.createdAt) }}</span>
        </div>
        <p class="mb-0">{{ comment.commentText }}</p>
    </div>
  </li>
</template>

<script>
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'

export default {
  name: 'CommentItem',
  props: {
    comment: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      authorName: '',
      authorAvatar: null
    }
  },
  async mounted() {
    if (this.comment.userId) {
        try {
            const user = await getUserProfile(this.comment.userId)
            if (user) {
                const userData = user.data || user
                this.authorName = (userData.firstName && userData.lastName) 
                    ? `${userData.firstName} ${userData.lastName}` 
                    : (userData.username || userData.Username || 'Unknown')
                
                this.authorAvatar = userData.avatar || userData.Avatar
            }
        } catch (e) {
            console.error('Failed to fetch comment author profile', e)
        }
    }
  },
  methods: {
    getAvatar,
    formatTime(timestamp) {
        if (!timestamp) return ''
        const date = new Date(timestamp)
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    goToProfile() {
        this.$router.push('/search-result/' + this.comment.userId)
    }
  }
}
</script>
