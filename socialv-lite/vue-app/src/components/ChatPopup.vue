<template>
  <div class="chat-popup shadow" :style="{ right: offset + 'px' }">
    <div class="chat-header d-flex align-items-center justify-content-between p-2 bg-primary text-white">
      <div class="d-flex align-items-center cursor-pointer" @click="$emit('minimize')">
        <div class="iq-profile-avatar status-online avatar-35 me-2">
          <img :src="user.img" class="rounded-circle" alt="user">
        </div>
        <div>
           <h6 class="mb-0 text-white font-size-14">{{ user.name }}</h6>
           <small class="font-size-11 text-white-50">Online</small>
        </div>
      </div>
      <div class="chat-header-icons d-flex align-items-center">
        <i class="ri-phone-line me-2 cursor-pointer header-icon"></i>
        <i class="ri-vidicon-line me-2 cursor-pointer header-icon"></i>
        <i class="ri-close-line cursor-pointer header-icon font-size-20" @click="$emit('close')"></i>
      </div>
    </div>
    <div v-if="!minimized" class="chat-main animate__animated animate__fadeInUp animate__faster">
        <div class="chat-content p-3" ref="chatContent">
            <!-- Loading State -->
            <div v-if="loading" class="text-center my-5">
              <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
            </div>

            <!-- Empty State -->
            <div v-if="!loading && messages.length === 0" class="text-center my-5">
              <i class="ri-message-3-line font-size-32 text-light-50 d-block mb-2"></i>
              <span class="text-secondary font-size-13">Hãy bắt đầu đoạn hội thoại</span>
            </div>

            <!-- Messages List -->
            <div v-else v-for="m in messages" :key="m.id" 
                 :class="['d-flex mb-3 align-items-end', m.isSent ? 'flex-row-reverse' : '']">
                <img v-if="!m.isSent" :src="getAvatar(m.senderAvatar)" class="rounded-circle avatar-25 me-2 mb-1" alt="">
                <div class="bubble-container">
                    <small :class="['sender-name d-flex align-items-center font-size-10 text-secondary mb-1 px-1', m.isSent ? 'justify-content-end' : '']">
                        <span class="fw-bold">{{ m.senderName || (m.isSent ? 'Bạn' : 'Người dùng') }}</span>
                        <span class="mx-1 opacity-50">•</span>
                        <span class="opacity-70">{{ formatTime(m.timestamp) }}</span>
                    </small>
                    <div :class="[
                      'p-2 font-size-13 shadow-sm bubble-content', 
                      m.isSent ? 'chat-message-sent' : 'chat-message-received'
                    ]">
                      {{ m.content }}
                    </div>
                </div>
            </div>
        </div>
        <div class="chat-footer p-2 border-top d-flex align-items-center bg-white">
           <div class="chat-footer-icons d-flex">
             <i class="ri-mic-line me-2 font-size-18 text-primary cursor-pointer"></i>
             <i class="ri-image-line me-2 font-size-18 text-primary cursor-pointer"></i>
           </div>
           <input v-model="message" type="text" 
                  class="form-control form-control-sm me-2 rounded-pill chat-input" 
                  placeholder="Aa" @keyup.enter="handleSendMessage" :disabled="sending">
           <i class="ri-thumb-up-fill font-size-20 text-primary cursor-pointer me-2" @click="handleLike"></i>
           <i class="ri-send-plane-2-fill font-size-20 text-primary cursor-pointer" @click="handleSendMessage"></i>
        </div>
    </div>
  </div>
</template>

<script>
import { getChatMessages, sendMessage } from '../api/chat'
import signalRService from '../services/signalR'

export default {
  name: 'ChatPopup',
  props: {
    user: Object,
    offset: {
      type: Number,
      default: 300
    },
    minimized: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      message: '',
      messages: [],
      loading: false,
      sending: false,
      currentUserId: null
    }
  },
  mounted() {
    this.getCurrentUserId()
    this.fetchMessages()
    this.setupSignalR()
  },
  beforeUnmount() {
    if (this.signalRCallback) {
        signalRService.offReceiveMessage(this.signalRCallback)
    }
    const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
    if (convId) {
        signalRService.leaveConversation(convId)
    }
  },
  watch: {
    'user.id': function() {
      this.fetchMessages()
    },
    'user.conversationId': function(newId) {
       if (newId) signalRService.joinConversation(newId)
    },
    messages() {
      this.scrollToBottom()
    }
  },
  methods: {
    async setupSignalR() {
        this.signalRCallback = (message) => {
            this.handleReceiveMessage(message)
        }
        signalRService.onReceiveMessage(this.signalRCallback)

        const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        if (convId) {
            signalRService.joinConversation(convId)
        }
    },
    handleReceiveMessage(m) {
        const msgConvId = m.conversationId || m.ConversationId
        const senderId = m.senderId || m.SenderId
        const receiverId = m.receiverId || m.ReceiverId
        const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        
        const isMatch = activeConvId && String(msgConvId) === String(activeConvId)
        const isFriendMatch = !activeConvId && this.user.role === 'Friend' && 
                             (String(senderId) === String(this.user.id) || String(receiverId) === String(this.user.id))

        if (isMatch || isFriendMatch) {
            if (isFriendMatch && msgConvId) this.user.conversationId = msgConvId
            // Deduplication inside pushNewMessage will prevent double-render
            this.pushNewMessage(m, senderId)
        }
    },
    pushNewMessage(m, senderId) {
        const msgId = m.messageId || m.MessageId || m.id || m.Id || m.MsgId || Date.now()
        
        // Prevent duplication
        if (this.messages.some(existing => String(existing.id) === String(msgId))) return

        // RELIABLE isMine check: Always compare senderId with the current logged-in user ID
        const currentIdStr = this.currentUserId ? String(this.currentUserId) : null
        const isMine = currentIdStr && senderId && String(senderId) === currentIdStr

        const newMessage = {
            id: msgId,
            content: m.content || m.Content || m.message || m.Message || m.text || m.Text || '',
            senderId: senderId,
            senderName: m.senderName || m.SenderName || (isMine ? 'Bạn' : 'Người dùng'),
            senderAvatar: m.senderAvatar || m.SenderAvatar || null,
            isSent: !!isMine,
            timestamp: m.createdAt || m.CreatedAt || m.timestamp || m.Timestamp || m.createdDate || m.CreatedDate || new Date().toISOString()
        }
        this.messages = [...this.messages, newMessage]
    },
    getCurrentUserId() {
        const token = localStorage.getItem('token')
        if (!token) return
        try {
            const base64Url = token.split('.')[1]
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            // Handle Unicode characters in token
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
            }).join(''))
            const decoded = JSON.parse(jsonPayload)
            this.currentUserId = decoded.nameid || decoded.UserID || decoded.id || decoded.sub || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
            console.log('[ChatPopup] Current User ID:', this.currentUserId)
        } catch (e) { console.error('Token Decode Error:', e) }
    },
    async fetchMessages() {
      const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
      if (!convId) return (this.messages = [])
      
      this.loading = true
      try {
        const res = await getChatMessages(convId)
        let data = (Array.isArray(res) ? res : (res.data || res.success && res.data || []))

        const currentIdStr = this.currentUserId ? String(this.currentUserId) : null

        this.messages = data.map(m => {
          const senderId = m.senderId || m.SenderId || m.userId || m.UserId
          // IGNORE backend isMine if it's unreliable, trust the ID match
          const isMine = currentIdStr && senderId && String(senderId) === currentIdStr
          
          console.log(`[ChatDiag] Msg ${m.id}: Sender=${senderId}, isMine=${isMine}, Me=${currentIdStr}`)

          return {
            id: m.messageId || m.MessageId || m.id || m.Id,
            content: m.content || m.Content || m.message || m.Message,
            senderId: senderId,
            senderName: m.senderName || m.SenderName || (isMine ? 'Bạn' : 'Người dùng'),
            senderAvatar: m.senderAvatar || m.SenderAvatar || null,
            isSent: !!isMine,
            timestamp: m.createdAt || m.CreatedAt || m.timestamp || m.Timestamp || m.createdDate || m.CreatedDate
          }
        })
      } catch (err) { console.error('Fetch Error:', err) } finally { this.loading = false }
    },
    async handleSendMessage() {
      if (!this.message.trim() || this.sending) return
      
      const content = this.message
      const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
      
      const payload = {
        conversationId: activeConvId || null,
        receiverId: activeConvId ? null : (this.user.role === 'Friend' ? this.user.id : null),
        content: content,
        type: 0 
      }

      // 1. Optimistic Update (Immediate Feedback)
      const tempId = 'temp-' + Date.now()
      const optimisticMsg = {
          id: tempId,
          content: content,
          senderId: this.currentUserId,
          senderName: 'Bạn',
          isSent: true,
          timestamp: new Date().toISOString(),
          status: 'sending'
      }
      this.messages = [...this.messages, optimisticMsg]
      this.message = ''

      this.sending = true
      try {
        const res = await sendMessage(payload)
        console.log('[ChatPopup] Send Response:', res)
        
        if (res.success && res.data) {
            const serverMsgId = res.data.messageId || res.data.MessageId || res.data.id
            const newConvId = res.data.conversationId || res.data.ConversationId
            
            // 2. Sync Conversation Context
            if (newConvId && !this.user.conversationId) {
                this.user.conversationId = newConvId
            }
            
            // 3. Sync Optimistic Message with Real ID
            const msg = this.messages.find(m => m.id === tempId)
            if (msg && serverMsgId) {
                msg.id = serverMsgId
                msg.status = 'sent'
            }
        } else {
            // Remove if failed
            this.messages = this.messages.filter(m => m.id !== tempId)
        }
      } catch (err) {
        console.error('Failed to send message:', err)
        this.messages = this.messages.filter(m => m.id !== tempId)
      } finally {
        this.sending = false
      }
    },
    handleLike() {
        console.log('Liked!')
        // Optional: Call send API with a like emoji or specific type
    },
    formatTime(timestamp) {
        if (!timestamp) return ''
        const date = new Date(timestamp)
        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${time} ${day}/${month}/${year}`
    },
    getAvatar(avatarPath) {
        if (!avatarPath) return this.user.img || 'https://via.placeholder.com/35'
        if (avatarPath.startsWith('http')) return avatarPath
        return `${import.meta.env.VITE_IMG_URL}/${avatarPath}`
    },
    scrollToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.chatContent
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      })
    }
  }
}
</script>

<style scoped>
.chat-popup {
    position: fixed;
    bottom: 0;
    width: 300px;
    z-index: 1000;
    background: white;
    border-radius: 12px 12px 0 0;
    overflow: hidden;
    /* Premium Multi-layer Shadow */
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.05);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.chat-header {
  height: 55px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.iq-profile-avatar.status-online:before {
    content: '';
    position: absolute;
    width: 10px;
    height: 10px;
    background: #2dcdb2;
    border: 2px solid #fff;
    border-radius: 50%;
    bottom: 0;
    right: 0;
    z-index: 1;
    animation: pulse-green 2s infinite;
}

@keyframes pulse-green {
	0% { box-shadow: 0 0 0 0 rgba(45, 205, 178, 0.7); }
	70% { box-shadow: 0 0 0 6px rgba(45, 205, 178, 0); }
	100% { box-shadow: 0 0 0 0 rgba(45, 205, 178, 0); }
}

.header-icon {
    padding: 5px;
    border-radius: 50%;
    transition: background 0.2s;
}
.header-icon:hover {
    background: rgba(255,255,255,0.2);
}

.chat-content {
  height: 350px;
  overflow-y: auto;
  background: #fdfdfd;
  scroll-behavior: smooth;
  border-bottom: 1px solid #f0f2f5;
}

.chat-message-received {
  background: #f0f2f5;
  border-radius: 12px;
  border-bottom-left-radius: 4px;
}

.bubble-container {
    max-width: 80%;
}

.sender-name {
    font-weight: 500;
    opacity: 0.8;
    letter-spacing: 0.3px;
}

.bubble-content {
    border-radius: 16px;
    /* Subtle bubble shadow for depth */
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    /* Ensure text wraps and box expands */
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
    white-space: pre-wrap;
    line-height: 1.4;
    text-align: left !important;
}

.chat-message-received.bubble-content {
  background: #ffffff !important; /* White for others */
  color: #333 !important;
  border: 1px solid #e0e0e0;
  border-bottom-left-radius: 4px;
}

.chat-message-sent.bubble-content {
  background-color: #0084ff !important; /* Blue for me */
  color: white !important;
  border-bottom-right-radius: 4px;
}

.chat-footer {
    background: #fff;
    min-height: 60px;
}

.chat-input {
    border: none;
    background: #f0f2f5;
    padding: 8px 15px;
    border-radius: 20px;
    font-size: 13px;
}
.chat-input:focus {
    box-shadow: inset 0 0 0 1px rgba(0,123,255,0.2);
    background: #ebebeb;
}

.cursor-pointer {
  cursor: pointer;
}

.font-size-10 { font-size: 10px; }
.font-size-11 { font-size: 11px; }
.font-size-14 { font-size: 14px; }
.font-size-20 { font-size: 20px; }

.avatar-25 {
    width: 25px;
    height: 25px;
    object-fit: cover;
}

.avatar-35 {
    width: 35px;
    height: 35px;
    object-fit: cover;
}
</style>
