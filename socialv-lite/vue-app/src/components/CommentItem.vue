<template>
  <li class="d-flex mb-3">
    <div class="user-img">
        <a :href="'/search-result/' + comment.userId" @click.prevent="goToProfile">
            <img :src="getAvatar(comment.userId, authorAvatar)" alt="userimg" class="avatar-35 rounded-circle img-fluid">
        </a>
    </div>
    <div class="comment-data-block ms-3">
        <div class="d-flex align-items-baseline">
            <h6 class="mb-1 me-2">
                <a :href="'/search-result/' + comment.userId" @click.prevent="goToProfile" class="text-dark">{{ authorName || 'User' }}</a>
            </h6>
            <span class="text-muted" style="font-size: 11px;">{{ formatTime(comment.createdAt || comment.CreatedAt) }}</span>
        </div>
        <p class="mb-0" v-html="formattedText || comment.commentText || comment.CommentText"></p>
    </div>
  </li>
</template>

<script>
import { getUserProfile } from '../api/auth'
import { getAvatar } from '../utils/avatar'
import { formatTime } from '../utils/time'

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
      authorAvatar: null,
      formattedText: ''
    }
  },
  mounted() {
    this.processText()
    
    // Check local data first
    const localAvatar = this.comment.userAvatar || this.comment.UserAvatar || this.comment.avatar || this.comment.Avatar
    const localName = this.comment.userName || this.comment.UserName || this.comment.authorName || this.comment.AuthorName
    
    if (localAvatar) this.authorAvatar = localAvatar
    if (localName) this.authorName = localName

    // Fetch user profile asynchronously without blocking render
    if ((!this.authorAvatar || !this.authorName) && this.comment.userId) {
        getUserProfile(this.comment.userId).then(user => {
            if (user) {
                const userData = user.data || user
                this.authorName = (userData.firstName || userData.lastName) 
                    ? (userData.firstName + ' ' + (userData.lastName || '')).trim() 
                    : (userData.username || userData.Username || 'Unknown')
                
                this.authorAvatar = userData.avatar || userData.Avatar
            }
        }).catch(() => {
            // Silently fail, use default values
        })
    }
  },
  watch: {
    'comment.commentText': {
        handler() { this.processText() }
    }
  },
  methods: {
    getAvatar,
    formatTime,
    async processText() {
       const text = this.comment.commentText || this.comment.CommentText
       if (!text) {
           this.formattedText = ''
           return
       }
       
       // Regex for @(id) format (New) and @username (Legacy)
       const idRegex = /@\((\d+)\)/g
       const userRegex = /@([\w.]+)/g
       
       const idMatches = [...new Set([...text.matchAll(idRegex)].map(m => m[1]))]
       const userMatches = [...new Set([...text.matchAll(userRegex)].map(m => m[1]))].filter(m => !/^\d+$/.test(m))

       if (idMatches.length === 0 && userMatches.length === 0) {
           this.formattedText = text
           return
       }

       let replacements = {}
       
       // Priority 1: Handle @(id) tags
       await Promise.all(idMatches.map(async (id) => {
           try {
                const res = await getUserProfile(id)
                const u = res.data || res
                if (u) {
                    const name = (u.firstName || u.lastName) 
                        ? `${u.firstName || ''} ${u.lastName || ''}`.trim() 
                        : (u.username || u.Username || `User ${id}`)
                    replacements[`@(${id})`] = `<a href="/search-result/${id}" class="fw-bold text-primary text-decoration-none" onclick="event.stopPropagation();">@${name}</a>`
                }
           } catch (e) {
                replacements[`@(${id})`] = `@User ${id}`
           }
       }))

       // Priority 2: Handle legacy @username tags
       await Promise.all(userMatches.map(async (username) => {
           try {
                const res = await getUserProfile(username)
                const u = res.data || res
                if (u) {
                    const name = (u.firstName || u.lastName) 
                        ? `${u.firstName || ''} ${u.lastName || ''}`.trim() 
                        : (u.username || u.Username || username)
                    replacements[`@${username}`] = `<a>@${name}</a>`
                }
           } catch (e) {}
       }))
       
       // Final replacement
       let result = text
       Object.keys(replacements).forEach(key => {
           result = result.split(key).join(replacements[key])
       })
       this.formattedText = result
    },
    goToProfile() {
        this.$router.push('/search-result/' + this.comment.userId)
    }
  }
}
</script>
