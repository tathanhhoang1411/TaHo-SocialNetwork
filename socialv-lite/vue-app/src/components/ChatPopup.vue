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
        <template v-if="user.id !== 'ai-chat'">
          <i class="ri-phone-line me-2 cursor-pointer header-icon"></i>
          <i class="ri-vidicon-line me-2 cursor-pointer header-icon" @click="$emit('video-call', user)"></i>
        </template>
        <i class="ri-close-line cursor-pointer header-icon font-size-22" @click.stop="$emit('close')"></i>
      </div>
    </div>
    <div v-if="!minimized" class="chat-main animate__animated animate__fadeInUp animate__faster">
        <div class="chat-content p-3" ref="chatContent">
            <!-- Loading State (Overlay or top spinner) -->
            <div v-if="loading && messages.length === 0" class="text-center my-5">
              <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
            </div>
            
            <div v-if="loading && messages.length > 0" class="text-center mb-2">
                <div class="spinner-border spinner-border-sm text-primary" style="width: 1rem; height: 1rem;" role="status"></div>
            </div>

            <!-- Empty State -->
            <div v-if="!loading && messages.length === 0" class="text-center my-5">
              <i class="ri-message-3-line font-size-32 text-light-50 d-block mb-2"></i>
              <span v-if="user.id === 'ai-chat'" class="text-secondary font-size-13 d-block mb-2">Note: Data will not be stored.</span>
              <span v-if="user.id !== 'ai-chat'" class="text-secondary font-size-13">Hãy bắt đầu đoạn hội thoại</span>
            </div>

            <!-- Messages List (Always render if length > 0) -->
            <template v-if="messages.length > 0">
                <div v-for="m in messages" :key="m.id" 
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
                        ]" :style="m.uploading ? 'opacity: 0.6;' : ''">
                          <template v-if="m.messageType === 1">
                            <div v-if="m.uploading" class="image-upload-loader position-absolute start-50 top-50 translate-middle">
                                <div class="spinner-border spinner-border-sm text-light" role="status"></div>
                            </div>
                            <SecureImage :path="m.content" />
                          </template>
                          <template v-else>
                            {{ m.content }}
                          </template>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Thinking Indicator -->
            <div v-if="isThinking" class="d-flex mb-3 align-items-end">
                <img :src="getAvatar(user.img)" class="rounded-circle avatar-25 me-2 mb-1" alt="">
                <div class="bubble-container">
                    <div class="p-2 font-size-13 shadow-sm bubble-content chat-message-received">
                        <div class="typing-indicator">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="chat-footer p-2 border-top d-flex align-items-center bg-white">
           <div class="chat-footer-icons d-flex">
             <i class="ri-mic-line me-2 font-size-18 text-primary cursor-pointer"></i>
             <i class="ri-image-line me-2 font-size-18 text-primary cursor-pointer" @click="$refs.fileInput.click()"></i>
             <input type="file" ref="fileInput" class="d-none" accept="image/*" @change="handleImageSelection">
           </div>
           <input ref="messageInput" v-model="message" type="text" 
                  class="form-control form-control-sm me-2 rounded-pill chat-input" 
                  :placeholder="user.id === 'ai-chat' ? 'Hỏi AI gì đó...' : 'Aa'" 
                  @keyup.enter="handleSendMessage" :disabled="sending || isThinking">
            
            <template v-if="isThinking">
                <i class="ri-stop-circle-fill font-size-24 text-danger cursor-pointer" @click="stopAI"></i>
            </template>
            <template v-else>
                <i v-if="user.id !== 'ai-chat'" class="ri-thumb-up-fill font-size-20 text-primary cursor-pointer me-2" @click="handleLike"></i>
                <i class="ri-send-plane-2-fill font-size-20 text-primary cursor-pointer" @click="handleSendMessage"></i>
            </template>
        </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { getChatMessages, sendMessage, uploadImage } from '../api/chat'
import { askAI } from '../api/ai'
import signalRService from '../services/signalR'
import SecureImage from './SecureImage.vue'

export default {
  name: 'ChatPopup',
  components: {
    SecureImage
  },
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
      isThinking: false,
      abortController: null,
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
    },
    minimized(val) {
        if (!val) {
            this.focusInput()
        }
    }
  },
  methods: {
    async setupSignalR() {
      if (this.user.id === 'ai-chat') return // Bỏ qua SignalR cho AI Chat
      this.signalRCallback = (message) => {
            this.handleReceiveMessage(message)
        }
        signalRService.onReceiveMessage(this.signalRCallback)

        const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        if (convId) {
            signalRService.joinConversation(convId)
        }
        this.focusInput()
    },
    focusInput() {
        this.$nextTick(() => {
            if (this.$refs.messageInput) {
                this.$refs.messageInput.focus()
            }
        })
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

        const serverType = m.messageType || m.MessageType
        const isImage = serverType === 1 || serverType === 'Image'

        const newMessage = {
            id: msgId,
            content: m.content || m.Content || m.message || m.Message || m.text || m.Text || '',
            messageType: isImage ? 1 : 0,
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
      if (this.user.id === 'ai-chat') {
          // AI Chat không lưu lịch sử tin nhắn trong DB, có thể load từ local nếu cần
          return
      }
      const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
      if (!convId) return (this.messages = [])
      
      this.loading = true
      try {
        const res = await getChatMessages(convId)
        let data = (Array.isArray(res) ? res : (res.data || res.success && res.data || []))

        const currentIdStr = this.currentUserId ? String(this.currentUserId) : null

        this.messages = data.map(m => {
          const senderId = m.senderId || m.SenderId || m.userId || m.UserId
          const isMine = currentIdStr && senderId && String(senderId) === currentIdStr
          
          const serverType = m.messageType || m.MessageType
          const isImage = serverType === 1 || serverType === 'Image'

          return {
            id: m.messageId || m.MessageId || m.id || m.Id,
            content: m.content || m.Content || m.message || m.Message,
            messageType: isImage ? 1 : 0,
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
      if (!this.message.trim() || this.sending || this.isThinking) return
      
      const content = this.message
      this.message = ''
      
      // Thêm tin nhắn của người dùng vào danh sách một cách đồng bộ (optimistic)
      const tempId = 'temp-' + Date.now()
      const userMsg = {
        id: tempId,
        content: content,
        isSent: true,
        timestamp: new Date().toISOString(),
        senderName: 'Bạn'
      }
      this.messages = [...this.messages, userMsg]
      this.scrollToBottom()

      if (this.user.id === 'ai-chat') {
          await this.handleAISend(content)
          return
      }

      const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
      
      const payload = {
        conversationId: activeConvId || null,
        receiverId: activeConvId ? null : (this.user.role === 'Friend' ? this.user.id : null),
        content: content,
        type: 0,
        messageType: 0 
      }

      this.sending = true
      try {
        const res = await sendMessage(payload)
        console.log('[ChatPopup] Send Response:', res)
        
        if (res.success && res.data) {
            const serverMsgId = res.data.messageId || res.data.MessageId || res.data.id
            const newConvId = res.data.conversationId || res.data.ConversationId
            
            // Sync Conversation Context
            if (newConvId && !this.user.conversationId) {
                this.user.conversationId = newConvId
            }
            
            // Sync Optimistic Message with Real ID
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
    async handleImageSelection(event) {
        const file = event.target.files[0]
        if (!file) return
        
        const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        if (!activeConvId && this.user.role !== 'Friend') {
            alert('Không tìm thấy cuộc trò chuyện để gửi ảnh.')
            return
        }

        // Optimistic UI for Image (we don't have the path yet, but we can show a placeholder or local URL)
        const tempId = 'temp-img-' + Date.now()
        const localUrl = URL.createObjectURL(file)
        this.messages.push({
            id: tempId,
            content: localUrl, 
            messageType: 1,
            isSent: true,
            uploading: true,
            timestamp: new Date().toISOString(),
            senderName: 'Bạn'
        })
        this.scrollToBottom()

        try {
            // Step 1: Upload
            const uploadRes = await uploadImage(file, activeConvId || 0)
            const imageUrl = uploadRes.imageUrl || uploadRes.data?.imageUrl || uploadRes
            
            if (!imageUrl) throw new Error('Upload failed: No image URL returned')

            // Step 2: Send Message with Image URL
            const payload = {
                conversationId: activeConvId || null,
                receiverId: activeConvId ? null : (this.user.role === 'Friend' ? this.user.id : null),
                content: imageUrl,
                type: 1,
                messageType: 1
            }
            
            const res = await sendMessage(payload)
            
            if (res.success && res.data) {
                const serverMsgId = res.data.messageId || res.data.MessageId || res.data.id
                const msg = this.messages.find(m => m.id === tempId)
                if (msg) {
                    msg.id = serverMsgId
                    msg.content = imageUrl
                    msg.uploading = false
                }
            }
        } catch (err) {
            console.error('Failed to send image:', err)
            this.messages = this.messages.filter(m => m.id !== tempId)
            alert('Gửi ảnh thất bại.')
        } finally {
            this.sending = false
            URL.revokeObjectURL(localUrl)
            event.target.value = '' // Clear input
        }
    },
    async handleAISend(content) {
        this.isThinking = true
        this.abortController = new AbortController()
        
        try {
            const aiResponse = await askAI(content, this.abortController.signal)
            this.messages.push({
                id: 'ai-' + Date.now(),
                content: aiResponse,
                isSent: false,
                timestamp: new Date().toISOString(),
                senderName: 'AI Chat',
                senderAvatar: this.user.img
            })
        } catch (err) {
            if (err.name === 'AbortError' || err.message === 'canceled' || axios.isCancel(err)) {
                console.log('AI response stopped by user')
            } else {
                this.messages.push({
                    id: 'error-' + Date.now(),
                    content: 'Đã có lỗi xảy ra. Hãy thử lại.',
                    isSent: false,
                    timestamp: new Date().toISOString(),
                    senderName: 'Hệ thống'
                })
            }
        } finally {
            this.isThinking = false
            this.abortController = null
            this.scrollToBottom()
        }
    },
    stopAI() {
        if (this.abortController) {
            this.abortController.abort()
            this.isThinking = false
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
        if (avatarPath.startsWith('http') || avatarPath.startsWith('/assets') || avatarPath.startsWith('assets')) return avatarPath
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
    position: relative;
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
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
}

.avatar-35 img {
    width: 35px;
    height: 35px;
    object-fit: cover;
    display: block;
}

.iq-profile-avatar {
    margin-top: 0 !important;
}

/* Typing Indicator */
.typing-indicator {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 0;
}

.typing-indicator span {
    width: 6px;
    height: 6px;
    background-color: #90949c;
    border-radius: 50%;
    display: inline-block;
    animation: typing 1s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
.typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

@keyframes typing {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-4px); }
}
</style>
