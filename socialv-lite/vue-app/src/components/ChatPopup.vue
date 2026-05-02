<template>
  <div class="chat-popup shadow" :style="{ right: offset + 'px' }">
    <div class="chat-header d-flex align-items-center justify-content-between p-2 bg-primary text-white">
      <div class="d-flex align-items-center cursor-pointer" @click="handleHeaderClick">
        <div :class="['iq-profile-avatar', 'avatar-35', 'me-2', (user.id === 'ai-chat' || store.isUserOnline(user.receiverId || user.userId || user.id) || user.isGroup) ? 'status-online' : 'status-offline']">
          <!-- Composite Avatar for Groups -->
          <div v-if="user.isGroup && user.participants && user.participants.length > 0" class="composite-avatar">
            <img v-for="(p, i) in user.participants.slice(0, 4)" :key="p.id" 
                 :src="getAvatar(p.id, p.avatar)" 
                 :class="'comp-img-' + i"
                 alt="member">
          </div>
          <img v-else :src="getAvatar(user.receiverId || user.userId || user.id, user.img || user.avatar)" class="rounded-circle" alt="user">
        </div>
        <div class="header-info flex-grow-1 overflow-hidden">
           <h6 class="mb-0 text-white font-size-14 text-truncate">{{ formatDisplayName(user.name) }}</h6>
           <small v-if="user.isGroup" class="font-size-11 text-white-50">
             {{ user.participants ? user.participants.length : 0 }} members
           </small>
           <small v-else class="font-size-11 text-white-50">
             {{ (user.id === 'ai-chat' || store.isUserOnline(user.receiverId || user.userId || user.id)) ? 'Online' : 'Offline' }}
           </small>
        </div>
      </div>
      <div class="chat-header-icons d-flex align-items-center ms-2">
        <template v-if="!user.isGroup && user.id !== 'ai-chat'">
          <i class="ri-phone-line me-2 cursor-pointer header-icon" @click="$emit('voice-call', user)"></i>
          <i class="ri-vidicon-line me-2 cursor-pointer header-icon" @click="$emit('video-call', user)"></i>
        </template>
        <i v-if="user.isGroup" class="ri-settings-3-line me-2 cursor-pointer header-icon" @click.stop="goToGroupSettings" title="Group Settings"></i>
        <i class="ri-close-line cursor-pointer header-icon font-size-22" @click.stop="$emit('close')"></i>
      </div>
    </div>

    <!-- Member List Modal (Local overlay) -->
    <div v-if="showMemberList" class="member-list-overlay animate__animated animate__fadeIn animate__faster" @click="showMemberList = false">
        <div class="member-list-card shadow-lg animate__animated animate__slideInDown" @click.stop>
            <div class="p-3 border-bottom d-flex justify-content-between align-items-center">
                <h6 class="mb-0 fw-bold">Group Members</h6>
                <i class="ri-close-line cursor-pointer font-size-20" @click="showMemberList = false"></i>
            </div>
            <div class="member-items custom-scrollbar">
                <div v-for="p in user.participants" :key="p.id" class="d-flex align-items-center p-2 member-row" @click="goToUserProfile(p)">
                    <img :src="getAvatar(p.id, p.avatar)" class="rounded-circle avatar-30 me-2 border shadow-sm">
                    <span class="font-size-13 fw-500">{{ p.name || 'User' }}</span>
                </div>
            </div>
        </div>
    </div>
    <div v-if="!minimized" class="chat-main animate__animated animate__fadeInUp animate__faster">
        <div class="chat-content p-3" ref="chatContent" @scroll="handleScroll">
            <!-- Loading Old Messages Spinner -->
            <div v-if="loadingMore" class="text-center py-2">
              <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
            </div>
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
              <span v-if="user.id !== 'ai-chat'" class="text-secondary font-size-13">Start a conversation</span>
            </div>

            <!-- Messages List (Always render if length > 0) -->
            <template v-if="messages.length > 0">
                <div v-for="(m, index) in messages" :key="m.id">
                    <!-- Date Separator -->
                    <div v-if="shouldShowDate(index)" class="chat-date-separator text-center my-3">
                        <span class="badge bg-light text-secondary font-size-10 px-3 py-1 fw-500 shadow-sm border">{{ formatDateSeparator(m.timestamp) }}</span>
                    </div>

                    <div v-if="m.senderId === 0" class="chat-system-message text-center my-2">
                        <span class="badge bg-soft-secondary text-secondary font-size-11 px-3 py-1 rounded-pill">
                            {{ m.content }}
                        </span>
                    </div>

                    <div v-else :class="['d-flex mb-3 align-items-end', m.isSent ? 'flex-row-reverse' : '']">
                        <img v-if="!m.isSent" :src="getAvatar(m.senderId, m.senderAvatar)" 
                            class="rounded-circle me-2 mb-1 cursor-pointer" style="width: 14px; height: 14px; min-width: 14px; object-fit: cover;"
                            alt="" @click="goToUserProfile({ id: m.senderId })">
                        <div class="bubble-container">
                            <!-- Sender Name for Groups -->
                            <div v-if="user.isGroup && !m.isSent" class="sender-name mb-1 ps-2">
                                <span class="text-primary" style="font-size: 10px !important; font-weight: 400 !important; opacity: 0.75 !important;">{{ m.senderName }}</span>
                            </div>

                            <div :class="[
                            'p-2 font-size-13 shadow-sm bubble-content', 
                            m.isSent ? 'chat-message-sent' : 'chat-message-received',
                            (!m.isSent && !m.isRead) ? 'message-unread-indicator' : ''
                            ]" 
                            :data-message-id="m.id"
                            :style="m.uploading ? 'opacity: 0.6;' : ''">
                            <template v-if="m.messageType === 1">
                                <div class="image-wrapper position-relative">
                                    <div v-if="m.status === 'sending'" class="image-upload-loader position-absolute start-50 top-50 translate-middle">
                                        <div class="spinner-border spinner-border-sm text-light" role="status"></div>
                                    </div>
                                    <SecureImage :path="m.content" class="chat-image" @click="openImageViewer" />
                                </div>
                            </template>
                            <template v-else-if="m.content && m.content.startsWith('[CALL_')">
                                <div :class="['call-log-message d-flex align-items-center', m.content.includes('SUCCESS') ? 'text-success' : 'text-danger']">
                                    <i :class="[m.content.includes('SUCCESS') ? (m.content.includes('thoại') ? 'ri-phone-fill' : 'ri-vidicon-fill') : 'ri-phone-missed-fill', 'me-2']"></i>
                                    <span>{{ m.content.replace('[CALL_SUCCESS]', '').replace('[CALL_MISSED]', '').replace('[CALL_FAILED]', '').trim() }}</span>
                                </div>
                            </template>
                            <template v-else-if="isVoiceMessage(m.messageType)">
                                <SecureAudio :path="m.content" />
                            </template>
                            <template v-else>
                                {{ m.content }}
                            </template>
                            </div>
                            <div :class="['message-status font-size-10 mt-1', m.isSent ? 'text-end' : 'text-start ms-1']">
                                <template v-if="m.isSent">
                                    <span v-if="m.status === 'sending'" class="text-secondary opacity-70">Sending...</span>
                                    <span v-else-if="m.status === 'failed'" class="text-danger">Failed</span>
                                    <span v-else-if="m.isRead" class="text-primary fw-bold">Seen</span>
                                    <span v-else class="text-secondary opacity-70">Sent</span>
                                    <span class="mx-1 opacity-50">•</span>
                                </template>
                                <span class="text-secondary opacity-70">{{ formatTimeOnly(m.timestamp) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Remote Typing Indicator -->
            <div v-if="remoteIsTyping" class="d-flex mb-3 align-items-end">
                <img :src="getAvatar(user.id, user.img || user.avatar)" class="rounded-circle me-2 mb-1" style="width: 14px; height: 14px; min-width: 14px; object-fit: cover;" alt="">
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

            <!-- Thinking Indicator -->
            <div v-if="isThinking" class="d-flex mb-3 align-items-end">
                <img :src="getAvatar(user.receiverId || user.userId || user.id, user.img || user.avatar)" class="rounded-circle avatar-25 me-2 mb-1" alt="">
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
        <div class="chat-footer p-2 border-top d-flex align-items-center bg-white position-relative">
             <!-- File Preview Area -->
            <div v-if="selectedFile" class="file-preview-container d-flex align-items-center bg-light rounded px-2 py-1 mb-2 position-absolute shadow-sm" style="bottom: 100%; left: 10px; right: 10px; z-index: 10;">
                 <template v-if="selectedFileType === 1">
                     <img :src="previewImageUrl" class="rounded me-2" style="width: 40px; height: 40px; object-fit: cover; border: 1px solid #ddd;">
                 </template>
                 <template v-else>
                     <i class="ri-mic-fill text-danger me-2 font-size-18"></i>
                 </template>
                 
                 <!-- Removed filename display as requested -->
                 <div class="flex-grow-1"></div>
                 <i class="ri-close-circle-fill ms-2 text-secondary cursor-pointer font-size-18 hover-danger" @click="clearSelectedFile"></i>
            </div>

            <div class="chat-footer-icons d-flex align-items-center position-relative me-2">
              <div v-if="isRecording" class="recording-indicator position-absolute" style="bottom: 100%; left: 0;">
                 <div class="dot"></div>
                 <span class="ms-1 font-size-10 text-danger fw-bold">REC</span>
              </div>
              <i class="ri-mic-line me-2 font-size-18 text-primary cursor-pointer mic-btn" 
                 :class="{ 'recording-active': isRecording }"
                 @mousedown="startRecording" 
                 @mouseup="stopRecording"
                 @mouseleave="stopRecording"
                 title="Nhấn giữ để ghi âm"></i>
              <i class="ri-image-line font-size-18 text-primary cursor-pointer" @click="$refs.fileInput.click()"></i>
             <input type="file" ref="fileInput" class="d-none" accept="image/*" @change="handleImageSelection">
           </div>
           
           <input ref="messageInput" v-model="message" type="text" 
                  class="form-control form-control-sm me-2 rounded-pill chat-input" 
                  :placeholder="user.id === 'ai-chat' ? 'Hỏi AI gì đó...' : 'Aa'" 
                  @keyup.enter="handleSendMessage" :disabled="sending || isThinking">
            
            <div class="chat-actions d-flex align-items-center">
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
  </div>

  <!-- Image Viewer Modal -->
  <div v-if="viewingImage" class="image-viewer-overlay" @click="closeImageViewer">
    <div class="image-viewer-container" @click.stop>
      <button class="image-viewer-close" @click="closeImageViewer">
        <i class="ri-close-line"></i>
      </button>
      <img :src="viewingImage" class="image-viewer-img" alt="Full size image">
    </div>
  </div>
</template>


<script>
import axios from 'axios'
import { getChatMessages, sendMessage, uploadFile, updateMessageReadStatus } from '../api/chat'
import { askAI } from '../api/ai'
import signalRService from '../services/signalR'
import { getAvatar } from '../utils/avatar'
import { store } from '../store'
import { formatTime } from '../utils/time'
import SecureImage from './SecureImage.vue'
import SecureAudio from './SecureAudio.vue'

export default {
  name: 'ChatPopup',
  components: {
    SecureImage,
    SecureAudio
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
      currentUserId: null,
      isRecording: false,
      mediaRecorder: null,
      audioChunks: [],
      selectedFile: null,
      selectedFileType: 3, // Default to voice if recording, set to 1 if image chosen
      viewingImage: null, // For image viewer modal
      observer: null,
      // Infinite Scroll State
      skip: 0,
      take: 10,
      hasMore: true,
      loadingMore: false,
      initialLoad: true,
      showMemberList: false,
      remoteIsTyping: false,
      typingTimeout: null,
      lastTypingSent: false
    }
  },
  mounted() {
    this.getCurrentUserId()
    this.fetchMessages()
    this.setupSignalR()
    this.requestNotificationPermission()
    this.initObserver()
  },
  updated() {
    this.observeMessages()
  },
  beforeUnmount() {
    if (this.signalRCallback) {
        signalRService.offReceiveMessage(this.signalRCallback)
    }
    if (this.chatUpdateCallback) {
        signalRService.off('ChatUpdate', this.chatUpdateCallback)
        signalRService.off('chatUpdate', this.chatUpdateCallback)
        signalRService.off('MessageRead', this.chatUpdateCallback)
        signalRService.off('ReadStatusUpdate', this.chatUpdateCallback)
    }
    const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
    if (convId) {
        signalRService.leaveConversation(convId)
    }
    if (this.typingStatusCallback) {
        signalRService.off('ReceiveTypingStatus', this.typingStatusCallback)
        signalRService.off('receiveTypingStatus', this.typingStatusCallback)
    }
    if (this.observer) this.observer.disconnect()
  },
  watch: {
    'user.id': function() {
      this.resetChatState()
      this.fetchMessages()
    },
    'user.conversationId': function(newId) {
       if (newId) signalRService.joinConversation(newId)
    },
    messages: {
      handler(newVal, oldVal) {
        // Only scroll to bottom if:
        // 1. It's the initial load
        // 2. We are NOT loading older messages (loadingMore is false)
        // 3. New messages were ADDED (length increased)
        // 4. The last message is different implies a new message arrived/sent at the bottom
        
        const isNewMessageAdded = newVal.length > oldVal.length;
        const lastMessageChanged = newVal.length > 0 && oldVal.length > 0 && newVal[newVal.length - 1].id !== oldVal[oldVal.length - 1].id;
        
        if (this.initialLoad || (isNewMessageAdded && !this.loadingMore && lastMessageChanged)) {
             this.scrollToBottom()
             this.initialLoad = false
             // Also force scroll if user was already at bottom (optional enhancement)
        } else if (newVal.length > oldVal.length && !this.loadingMore && oldVal.length === 0) {
            // Case where messages loaded from 0 to N (initial fetch or switch user)
            this.scrollToBottom()
        }
        
        this.$nextTick(() => {
            this.observeMessages()
        })
      },
      deep: true
    },
    message(newVal) {
      if (this.user.id === 'ai-chat') return
      
      if (newVal.length > 0 && !this.lastTypingSent) {
          this.broadcastTypingStatus(true)
          this.lastTypingSent = true
      }
      
      if (this.typingTimeout) clearTimeout(this.typingTimeout)
      
      this.typingTimeout = setTimeout(() => {
          if (this.lastTypingSent) {
              this.broadcastTypingStatus(false)
              this.lastTypingSent = false
          }
      }, 3000)
    },
    minimized(val) {
        if (!val) {
            this.focusInput()
        }
    }
  },
  computed: {
    store() {
      return store
    },
    previewImageUrl() {
        if (this.selectedFile && this.selectedFileType === 1) {
            return URL.createObjectURL(this.selectedFile)
        }
        return null
    }
  },
  methods: {
    async setupSignalR() {
      if (this.user.id === 'ai-chat') return // Bỏ qua SignalR cho AI Chat
      this.signalRCallback = (message) => {
            this.handleReceiveMessage(message)
        }
        signalRService.onReceiveMessage(this.signalRCallback)

        this.chatUpdateCallback = (data) => {
            // console.log('[ChatPopup] Chat Update received:', data)
            this.handleChatUpdate(data)
        }
        signalRService.on('ChatUpdate', this.chatUpdateCallback)
        signalRService.on('chatUpdate', this.chatUpdateCallback)
        signalRService.on('MessageRead', this.chatUpdateCallback)
        signalRService.on('messageRead', this.chatUpdateCallback)
        signalRService.on('ReadStatusUpdate', this.chatUpdateCallback)
        signalRService.on('readStatusUpdate', this.chatUpdateCallback)
        signalRService.on('ReceiveReadStatus', this.chatUpdateCallback)
        signalRService.on('receiveReadStatus', this.chatUpdateCallback)
        
        this.typingStatusCallback = (data) => {
            let status = data
            if (Array.isArray(data)) status = data[1]
            
            const senderId = status.userId || status.UserId
            const isTyping = status.isTyping || status.IsTyping
            const convId = status.conversationId || status.ConversationId

            // Kiểm tra xem có đúng là hội thoại hiện tại không
            const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
            const isMatch = activeConvId && String(convId) === String(activeConvId)
            const isFriendMatch = !activeConvId && String(senderId) === String(this.user.id)

            if ((isMatch || isFriendMatch) && String(senderId) !== String(this.currentUserId)) {
                this.remoteIsTyping = isTyping
                if (isTyping) {
                    this.$nextTick(() => this.scrollToBottom())
                }
            }
        }
        signalRService.on('ReceiveTypingStatus', this.typingStatusCallback)
        signalRService.on('receiveTypingStatus', this.typingStatusCallback)

        const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        if (convId) {
            signalRService.joinConversation(convId)
        }
        this.focusInput()
    },
    handleHeaderClick() {
        if (this.user.isGroup) {
            this.showMemberList = !this.showMemberList
        } else {
            this.goToUserProfile(this.user)
        }
    },
    focusInput() {
        this.$nextTick(() => {
            if (this.$refs.messageInput) {
                this.$refs.messageInput.focus()
            }
        })
    },
    handleReceiveMessage(data) {
        // SignalR may send data as an object OR an array [senderId, messageData]
        let m = data
        if (Array.isArray(data)) {
            // If it's an array, the actual message data is usually the second element
            // or we might need to combine them. Based on signalR.js, it passes args directly.
            m = data.length > 1 ? data[1] : data[0]
        }

        const msgConvId = m.conversationId || m.ConversationId
        const senderId = m.senderId || m.SenderId
        const receiverId = m.receiverId || m.ReceiverId
        const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        
        const isMatch = activeConvId && String(msgConvId) === String(activeConvId)
        const isFriendMatch = !activeConvId && (this.user.role === 'Friend' || this.user.role === 'User') && 
                             (String(senderId) === String(this.user.id) || String(receiverId) === String(this.user.id))

        if (isMatch || isFriendMatch) {
            if (isFriendMatch && msgConvId) this.user.conversationId = msgConvId
            this.pushNewMessage(m, senderId)
            this.scrollToBottom()
        } else {
            // Hiển thị thông báo trình duyệt nếu cuộc hội thoại không đang mở hoặc bị thu nhỏ
            this.showBrowserNotification(m)
        }
    },
    handleChatUpdate(data) {
        // data might be { messageId, conversationId, isRead, ... }
        if (!data) return
        
        console.log('[ChatPopup] Processing Update:', JSON.stringify(data))
        
        let updateData = data
        if (Array.isArray(data)) {
            updateData = data.length > 1 ? data[1] : data[0]
        }

        const msgId = updateData.messageId || updateData.MessageId || updateData.id || updateData.Id
        const isRead = updateData.isRead !== undefined ? updateData.isRead : (updateData.IsRead !== undefined ? updateData.IsRead : true)
        
        if (msgId) {
            const msg = this.messages.find(m => String(m.id) === String(msgId))
            if (msg) {
                msg.isRead = isRead
                // console.log('[ChatPopup] Message status updated to Seen:', msgId)
            }
        } else {
            const convId = updateData.conversationId || updateData.ConversationId
            const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
            if (convId && activeConvId && String(convId) === String(activeConvId)) {
                // If it's a conversation-wide update, mark all my sent messages as read
                this.messages.forEach(m => {
                    if (m.isSent) m.isRead = true
                })
                // console.log('[ChatPopup] All sent messages in conv marked as Seen:', convId)
            }
        }
    },
    async requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            await Notification.requestPermission()
        }
    },
    showBrowserNotification(m) {
        if (Notification.permission === 'granted' && document.hidden) {
            const senderName = m.senderName || m.SenderName || 'Tin nhắn mới'
            const content = m.messageType === 1 ? '[Hình ảnh]' : (m.messageType === 2 ? '[Tin nhắn thoại]' : m.content)
            
            const notification = new Notification(senderName, {
                body: content,
                icon: this.getAvatar(m.senderAvatar)
            })
            notification.onclick = () => {
                window.focus()
                this.$emit('minimize') // Mở rộng chat nếu đang bị thu nhỏ
            }
        }
    },
    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            this.mediaRecorder = new MediaRecorder(stream)
            this.audioChunks = []
            
            this.mediaRecorder.ondataavailable = (e) => {
                this.audioChunks.push(e.data)
            }
            
            this.mediaRecorder.onstop = () => {
                const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' })
                // Create a File object for preview and upload
                const fileName = `voice_message_${Date.now()}.webm`
                this.selectedFile = new File([audioBlob], fileName, { type: 'audio/webm' })
                this.selectedFileType = 3 // Voice type
                stream.getTracks().forEach(track => track.stop())
            }
            
            this.mediaRecorder.start()
            this.isRecording = true
        } catch (err) {
        }
    },
    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop()
            this.isRecording = false
        }
    },
    async sendVoiceMessage(blob) {
        const file = new File([blob], "voice-message.webm", { type: 'audio/webm' })
        const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        
        const tempId = 'temp-voice-' + Date.now()
        this.messages.push({
            id: tempId,
            content: URL.createObjectURL(blob),
            messageType: 2,
            isSent: true,
            uploading: true,
            timestamp: new Date().toISOString(),
            senderName: 'Bạn'
        })
        
        try {
            // Bước 1: Upload voice
            const resUpload = await uploadVoice(file, activeConvId || 0)

            // Lấy đường dẫn: Ưu tiên chuỗi nếu server trả về trực tiếp, sau đó mới tìm trong object
            let audioPath = null
            if (typeof resUpload === 'string' && resUpload.length > 0) {
                audioPath = resUpload
            } else if (resUpload && typeof resUpload === 'object') {
                // Kiểm tra mọi trường hợp có thể xảy ra từ Backend (bao gồm voiceUrl mới phát hiện)
                audioPath = resUpload.voiceUrl || resUpload.data?.voiceUrl || 
                            resUpload.path || resUpload.data?.path || 
                            resUpload.imageUrl || resUpload.data?.imageUrl || 
                            resUpload.content
            }
            
            if (!audioPath) {
                throw new Error('Không lấy được đường dẫn file âm thanh từ Server')
            }

            // Bước 2: Send message khớp với Postman
            const payload = {
                content: audioPath,
                type: 3 // Loại 3 cho tin nhắn thoại
            }

            // Gắn ID (Ép kiểu về Number để tránh lỗi định dạng JSON)
            if (activeConvId) {
                payload.conversationId = Number(activeConvId)
            } else if (this.user.role === 'Friend' || this.user.role === 'User') {
                payload.receiverId = Number(this.user.id)
            }
            
            const res = await sendMessage(payload)
            if (res.success || res.data) {
                const data = res.data || res
                const serverMsgId = data.messageId || data.id
                const msg = this.messages.find(m => m.id === tempId)
                if (msg) {
                    msg.id = serverMsgId
                    msg.content = audioPath
                    msg.uploading = false
                }
            }
        } catch (err) {
            this.messages = this.messages.filter(m => m.id !== tempId)
            store.addNotification('Gửi tin nhắn thoại thất bại: ' + (err.response?.data?.title || err.message), 'error')
        }
    },
    pushNewMessage(m, senderId) {
        const msgId = m.messageId || m.MessageId || m.id || m.Id || m.MsgId || Date.now()
        
        // Prevent duplication & Handle Optimistic UI Replacement
        const currentIdStr = this.currentUserId ? String(this.currentUserId) : null
        const realSenderId = senderId || m.senderId || m.SenderId || m.userId || m.UserId
        const isMine = currentIdStr && realSenderId && String(realSenderId) === currentIdStr

        // Nếu là tin nhắn của chính mình, hãy tìm xem có tin nhắn tạm (sending) nào không để thay thế
        if (isMine) {
            const tempMsg = this.messages.find(msg => msg.status === 'sending' && msg.id.toString().startsWith('temp-'));
            if (tempMsg) {
                tempMsg.id = msgId;
                tempMsg.status = 'sent';
                tempMsg.content = m.content || m.Content || m.message || m.Message || tempMsg.content;
                return;
            }
        }

        if (this.messages.some(existing => String(existing.id) === String(msgId))) return

        const serverType = m.messageType || m.MessageType
        const isImage = serverType === 1 || serverType === 'Image'
        const isVoice = serverType === 2 || serverType === 3 || serverType === 'Voice'

        const newMessage = {
            id: msgId,
            content: m.mediaUrl || m.MediaUrl || m.content || m.Content || m.message || m.Message || '',
            messageType: isImage ? 1 : (isVoice ? 2 : 0),
            senderId: realSenderId,
            senderName: m.senderName || m.SenderName || (isMine ? 'Bạn' : 'Người dùng'),
            senderAvatar: m.senderAvatar || m.SenderAvatar || null,
            isSent: !!isMine,
            isRead: m.isRead || m.IsRead || false,
            timestamp: m.createdAt || m.CreatedAt || m.timestamp || m.Timestamp || new Date().toISOString()
        }
        this.messages = [...this.messages, newMessage]

        // Auto-mark as read if chat is active (not minimized) and message is from others
        if (!this.minimized && !newMessage.isSent) {
            store.markAsRead(this.user.role === 'Conversation' ? this.user.id : this.user.conversationId, newMessage.id)
        }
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
        } catch (e) { }
    },
    resetChatState() {
        this.messages = []
        this.skip = 0
        this.take = 10
        this.hasMore = true
        this.loadingMore = false
        this.initialLoad = true
    },
    async fetchMessages() {
      if (this.user.id === 'ai-chat') return

      const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
      if (!convId) return (this.messages = [])
      
      this.loading = true
      try {
        const res = await getChatMessages(convId, 0, this.take)
        let data = (Array.isArray(res) ? res : (res.data || res.success && res.data || []))
        
        // Reverse to show oldest first (standard chat behavior) if backend returns newest first
        // But if backend supports skip/take, it typically returns newest messages. 
        // We usually want to display them in chronological order.
        // Assuming backend returns [Newest, ..., Oldest] or [Oldest, ..., Newest]
        // Let's sort by timestamp just to be safe
        data.sort((a, b) => new Date(a.createdAt || a.timestamp) - new Date(b.createdAt || b.timestamp))

        const currentIdStr = this.currentUserId ? String(this.currentUserId) : null

        this.messages = this.processMessages(data, currentIdStr)
        
        // Auto-mark the latest unread message as read on load
        if (this.messages.length > 0) {
            const latestForeign = [...this.messages].reverse().find(m => !m.isSent)
            if (latestForeign) {
                store.markAsRead(convId, latestForeign.id)
            }
        }
        
        // Update skip for next load
        this.skip = data.length
        if (data.length < this.take) {
            this.hasMore = false
        }
      } catch (err) { } finally { this.loading = false }
    },
    async loadMoreMessages() {
        if (this.loadingMore || !this.hasMore) return

        const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        if (!convId) return

        this.loadingMore = true
        // Capture current scroll height to maintain position
        const container = this.$refs.chatContent
        const oldScrollHeight = container.scrollHeight
        const oldScrollTop = container.scrollTop

        try {
            const res = await getChatMessages(convId, this.skip, this.take)
            let data = (Array.isArray(res) ? res : (res.data || res.success && res.data || []))
            
            if (data.length > 0) {
                // Sort old messages chronologically
                data.sort((a, b) => new Date(a.createdAt || a.timestamp) - new Date(b.createdAt || b.timestamp))
                
                const currentIdStr = this.currentUserId ? String(this.currentUserId) : null
                const newMessages = this.processMessages(data, currentIdStr)
                
                // Prepend old messages
                this.messages = [...newMessages, ...this.messages]
                
                this.skip += data.length
                
                // Restore scroll position
                this.$nextTick(() => {
                    const newScrollHeight = container.scrollHeight
                    container.scrollTop = newScrollHeight - oldScrollHeight + oldScrollTop
                })
            }

            if (data.length < this.take) {
                this.hasMore = false
            }
        } catch (err) {
        } finally {
            this.loadingMore = false
        }
    },
    handleScroll(e) {
        if (e.target.scrollTop === 0 && this.hasMore && !this.loadingMore) {
            this.loadMoreMessages()
        }
    },
    processMessages(data, currentIdStr) {
        return data.map(m => {
          const senderId = m.senderId || m.SenderId || m.userId || m.UserId
          const isMine = currentIdStr && senderId && String(senderId) === currentIdStr
          
          const serverType = m.messageType || m.MessageType
          const isImage = serverType === 1 || serverType === 'Image'
          const isVoice = serverType === 2 || serverType === '3' || serverType === 3 || serverType === 'Voice'

          return {
            id: m.messageId || m.MessageId || m.id || m.Id,
            content: m.mediaUrl || m.MediaUrl || m.content || m.Content || m.message || m.Message,
            messageType: isImage ? 1 : (isVoice ? 2 : 0),
            senderId: senderId,
            senderName: m.senderName || m.SenderName || (isMine ? 'Bạn' : 'Người dùng'),
            senderAvatar: m.senderAvatar || m.SenderAvatar || null,
            isSent: !!isMine,
            isRead: m.isRead || m.IsRead || false,
            timestamp: m.createdAt || m.CreatedAt || m.timestamp || m.Timestamp || m.createdDate || m.CreatedDate
          }
        })
    },
    broadcastTypingStatus(isTyping) {
        const convId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
        const targetUserId = (this.user.role === 'Friend' || this.user.role === 'User') ? this.user.id : null
        signalRService.sendTypingStatus(targetUserId, convId, isTyping)
    },
    async handleSendMessage() {
      if ((!this.message.trim() && !this.selectedFile) || this.sending || this.isThinking) return
      
      const content = this.message
      const fileToSend = this.selectedFile
      const typeToSend = this.selectedFileType || 0 // 0 for text, 3 for voice, 1 for image
      
      this.message = ''
      this.selectedFile = null
      this.selectedFileType = 0
      
      // Stop typing status
      if (this.typingTimeout) clearTimeout(this.typingTimeout)
      if (this.lastTypingSent) {
          this.broadcastTypingStatus(false)
          this.lastTypingSent = false
      }

      // Case 1: Send File (Voice or Image)
      if (fileToSend) {
        const isVoice = typeToSend === 3
        const tempId = 'temp-file-' + Date.now()
        
        // Optimistic UI
        this.messages.push({
            id: tempId,
            content: URL.createObjectURL(fileToSend),
            messageType: isVoice ? 2 : 1, // Frontend mapping: 1=Image, 2=Voice (Player)
            isSent: true,
            status: 'sending',
            uploading: true,
            timestamp: new Date().toISOString(),
            senderName: 'Bạn'
        })
        this.scrollToBottom()

        const activeConvId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId

        try {
            // Step 1: Upload File
            const uploadRes = await uploadFile(fileToSend, activeConvId, typeToSend)

            // Extract Path (Support multiple response formats)
            let filePath = null
            if (typeof uploadRes === 'string' && uploadRes.length > 0) {
                filePath = uploadRes
            } else if (uploadRes && typeof uploadRes === 'object') {
                filePath = uploadRes.path || uploadRes.url || uploadRes.voiceUrl || uploadRes.imageUrl || uploadRes.content || (uploadRes.data && (uploadRes.data.path || uploadRes.data.url))
            }

            if (!filePath) throw new Error('Không lấy được đường dẫn file từ Server')

            // Step 2: Send Message with File Path
            const payload = {
                conversationId: activeConvId ? Number(activeConvId) : 0,
                content: filePath,
                type: typeToSend
            }
            
            // Handle sending to a friend/user (new conversation)
            if (!activeConvId && (this.user.role === 'Friend' || this.user.role === 'User')) {
                payload.receiverId = Number(this.user.id)
            }

            const sendRes = await sendMessage(payload)

            // Step 3: Update Optimistic Message
            const msg = this.messages.find(m => m.id === tempId)
            if (msg) {
                msg.uploading = false
                msg.status = 'sent'
                // Update with server ID if available
                const data = sendRes.data || sendRes
                if (data && (data.id || data.messageId)) {
                    msg.id = data.id || data.messageId
                }
                // If a new conversation was created, refresh sidebar
                const newConvId = data && (data.conversationId || data.ConversationId)
                if (newConvId && !this.user.conversationId) {
                    this.user.conversationId = newConvId
                    store.fetchConversations()
                }
            }
        } catch (err) {
             this.messages = this.messages.filter(m => m.id !== tempId)
             store.addNotification('Gửi file thất bại: ' + (err.message || 'Lỗi không xác định'), 'error')
        }
        return
      }

      // Case 2: Send Text
      
      // Thêm tin nhắn text vào danh sách một cách đồng bộ (optimistic)
      const tempId = 'temp-' + Date.now()
      const userMsg = {
        id: tempId,
        content: content,
        isSent: true,
        status: 'sending',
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
        receiverId: activeConvId ? null : ((this.user.role === 'Friend' || this.user.role === 'User') ? this.user.id : null),
        content: content,
        type: 0,
        messageType: 0 
      }

      this.sending = true
      try {
        const res = await sendMessage(payload)
        
        // Be flexible with the response structure
        const data = res.data || (res.success ? res.data : res) || {}
        const serverMsgId = data.messageId || data.MessageId || data.id || data.Id
        const newConvId = data.conversationId || data.ConversationId
        
        // Sync Conversation Context
        const isNewConversation = newConvId && !this.user.conversationId
        if (isNewConversation) {
            this.user.conversationId = newConvId
            // Refresh sidebar so new conversation appears immediately
            store.fetchConversations()
        }
        
        // Sync Optimistic Message with Real ID
        const msg = this.messages.find(m => m.id === tempId)
        if (msg) {
            if (serverMsgId) msg.id = serverMsgId
            msg.status = 'sent'
        }
      } catch (err) {
        // Keep the message but show error status instead of removing it immediately?
        // Or remove if it's a critical failure. For now, following current logic of removal:
        this.messages = this.messages.filter(m => m.id !== tempId)
      } finally {
        this.sending = false
      }
    },
    clearSelectedFile() {
        this.selectedFile = null
        this.selectedFileType = 0
        // Clear input file value if needed
        if (this.$refs.fileInput) this.$refs.fileInput.value = ''
    },
    async handleImageSelection(event) {
        const file = event.target.files[0]
        if (!file) return
        
        // Thay vì gửi ngay, set vào state để preview
        this.selectedFile = file
        this.selectedFileType = 1 // MessageType 1 = Image
        
        // Reset input để có thể chọn lại file giống tên
        event.target.value = ''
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
    formatDisplayName(name) {
        if (!name) return ''
        const trimmed = name.trim()
        
        // Return full name, template/CSS will handle truncation if too long
        return trimmed
    },
    handleLike() {
        console.log('Liked!')
        // Optional: Call send API with a like emoji or specific type
    },
    formatTime(timestamp) {
        return formatTime(timestamp)
    },
    isVoiceMessage(type) {
        return type === 2 || type === 3 || type === 'Voice';
    },
    getAvatar(userId, avatarPath) {
        // If only one arg, it's the avatarPath and we use this.user.id as default
        if (arguments.length === 1) {
            return getAvatar(this.user?.id || this.user?.userId, userId)
        }
        return getAvatar(userId, avatarPath)
    },
    goToUserProfile(target) {
        if (!target || target.id === 'ai-chat') return
        const targetId = target.receiverId || target.userId || target.id
        if (!targetId) return
        
        const currentId = this.currentUserId
        if (String(targetId) === String(currentId)) {
            this.$router.push('/profile')
        } else {
            this.$router.push('/search-result/' + targetId)
        }
    },
    shouldShowDate(index) {
        if (!this.messages[index] || !this.messages[index].timestamp) return false;
        if (index === 0) return true;
        
        const current = new Date(this.messages[index].timestamp).toDateString();
        const previous = new Date(this.messages[index-1].timestamp).toDateString();
        
        return current !== previous;
    },
    formatDateSeparator(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-GB'); // Always show DD/MM/YYYY
    },
    formatTimeOnly(timestamp) {
        return formatTime(timestamp, { timeOnly: true })
    },
    scrollToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.chatContent
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      })
    },
    openImageViewer(imageUrl) {
      this.viewingImage = imageUrl
    },
    closeImageViewer() {
      this.viewingImage = null
    },
    initObserver() {
        if (this.observer) return
        console.log('[ChatPopup] Init Observer')
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const msgId = entry.target.dataset.messageId
                    console.log('[ChatPopup] Message visible:', msgId)
                    if (msgId) {
                        this.markAsRead(msgId)
                        this.observer.unobserve(entry.target)
                    }
                }
            })
        }, {
            root: this.$refs.chatContent,
            threshold: 0.1 // Trigger khi chỉ cần 10% tin nhắn xuất hiện
        })
    },
    observeMessages() {
        if (!this.observer || !this.$refs.chatContent) return
        
        // Find all unread messages from others
        const unreadMsgs = this.$refs.chatContent.querySelectorAll('.message-unread-indicator')
        // console.log(`[ChatPopup] Observing ${unreadMsgs.length} unread messages`)
        unreadMsgs.forEach(el => {
            this.observer.observe(el)
        })
    },
    async markAsRead(msgId) {
        const msg = this.messages.find(m => String(m.id) === String(msgId))
        if (!msg || msg.isRead) return
        
        // Optimistic update
        msg.isRead = true
        
        try {
            await updateMessageReadStatus(msgId, true)
        } catch (err) {
            console.error('Failed to update read status', err)
            // Revert if failed (optional, usually not needed for read status)
        }
    },
    goToGroupSettings() {
       const groupId = this.user.role === 'Conversation' ? this.user.id : this.user.conversationId
       if (groupId) {
         this.$router.push(`/group-settings/${groupId}`)
         this.$emit('close') // Optional: close popup when navigating?
       }
    }
  }
}
</script>

<style scoped>
.chat-date-separator span {
    border-radius: 20px;
    background: #f8f9fa !important;
    color: #888 !important;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.chat-popup {
    position: fixed;
    bottom: 0;
    width: 310px; /* Slightly wider for better readability */
    z-index: 1000;
    background: var(--card-bg);
    border-radius: 15px 15px 0 0;
    overflow: hidden;
    /* Stronger, more distinct shadow for better separation */
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.05);
    border: 1px solid var(--border-color);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.chat-header {
  height: 55px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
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
  background: var(--card-bg);
  scroll-behavior: smooth;
  border-bottom: 1px solid var(--border-color);
}

.chat-message-received {
  background: var(--body-bg);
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
  background: var(--body-bg) !important; /* Soft dark for others */
  color: var(--text-main) !important;
  border: 1px solid var(--border-color);
  border-bottom-left-radius: 4px;
}

.chat-message-sent.bubble-content {
  background-color: #0084ff !important; /* Blue for me */
  color: white !important;
  border-bottom-right-radius: 4px;
}

/* Remove background and padding for Image messages */
.chat-message-sent.bubble-content:has(img),
.chat-message-received.bubble-content:has(img) {
    background: transparent !important;
    border: none;
    padding: 0 !important;
    box-shadow: none;
}

.chat-image {
    max-width: 220px;
    border-radius: 12px;
    display: block;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.message-status {
    opacity: 0.8;
    font-weight: 500;
}

.sender-name {
    max-width: 130px; /* Limit overall width */
}

.sender-name span.fw-bold {
    display: inline-block;
    max-width: 140px; /* Allow more space for full name */
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: bottom;
}

.image-wrapper {
    transition: opacity 0.3s;
}

.image-wrapper:has(.image-upload-loader) {
    opacity: 0.7;
    filter: grayscale(0.2);
}

.chat-footer {
    background: var(--card-bg);
    min-height: 60px;
    border-top: 1px solid var(--border-color);
}

.chat-input {
    border: none;
    background: var(--body-bg);
    padding: 8px 15px;
    border-radius: 20px;
    font-size: 13px;
    color: var(--text-main);
}
.chat-input:focus {
    box-shadow: inset 0 0 0 1px rgba(0,123,255,0.2);
    background: var(--body-bg);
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

/* Voice Message / Recording Styles */
.voice-msg-player {
    max-width: 100%;
    height: 35px;
    filter: brightness(0.95);
}

.mic-btn {
    transition: all 0.2s;
}

.mic-btn.recording-active {
    color: #dc3545 !important;
    transform: scale(1.3);
}

.recording-indicator {
    top: -25px;
    left: 0;
    display: flex;
    align-items: center;
    background: white;
    padding: 2px 8px;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    border: 1px solid #f8d7da;
}

.recording-indicator .dot {
    width: 8px;
    height: 8px;
    background: #dc3545;
    border-radius: 50%;
    animation: blink 1s infinite;
}

@keyframes blink {
    0% { opacity: 1; }
    50% { opacity: 0; }
    100% { opacity: 1; }
}

/* Image Viewer Modal Styles */
.image-viewer-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.85);
    backdrop-filter: blur(5px);
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.3s ease;
}

.image-viewer-container {
    position: relative;
    max-width: 90vw;
    max-height: 90vh;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: zoomIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.image-viewer-img {
    max-width: 100%;
    max-height: 90vh;
    border-radius: 8px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.5);
    object-fit: contain;
}

.image-viewer-close {
    position: absolute;
    top: -40px;
    right: -40px;
    background: transparent;
    border: none;
    color: white;
    font-size: 32px;
    cursor: pointer;
    transition: transform 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
}

.image-viewer-close:hover {
    transform: scale(1.2);
    color: #ff4d4d;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes zoomIn {
    from { transform: scale(0.85); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}

@media (max-width: 768px) {
    .image-viewer-close {
        top: 20px;
        right: 20px;
        background: rgba(0,0,0,0.5);
        border-radius: 50%;
    }
}

/* Group Chat Specific Styles */
.composite-avatar {
    position: relative;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    overflow: hidden;
    background: #eef1f6;
}

.composite-avatar img {
    position: absolute;
    width: 22px;
    height: 22px;
    border: 1px solid white;
    border-radius: 50%;
}

.comp-img-0 { top: 0; left: 0; z-index: 4; }
.comp-img-1 { top: 0; right: 0; z-index: 3; }
.comp-img-2 { bottom: 0; left: 0; z-index: 2; }
.comp-img-3 { bottom: 0; right: 0; z-index: 1; }

.member-list-overlay {
    position: absolute;
    top: 55px; /* Below header */
    left: 0;
    width: 100%;
    height: calc(100% - 55px);
    background: rgba(0,0,0,0.2);
    z-index: 500;
}

.member-list-card {
    background: var(--card-bg);
    max-height: 80%;
    margin-bottom: auto;
    border-bottom-left-radius: 12px;
    border-bottom-right-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    color: var(--text-main);
}

.member-items {
    overflow-y: auto;
    padding: 10px;
}

.member-row {
    transition: background 0.2s;
    border-radius: 8px;
    cursor: pointer;
    color: var(--text-main);
}

.member-row:hover {
    background: var(--body-bg);
}

.avatar-30 {
    width: 30px;
    height: 30px;
    object-fit: cover;
}

.sender-name {
    color: var(--text-muted);
    font-weight: 600;
    font-family: inherit;
}
@media (max-width: 576px) {
    .chat-popup {
        width: 300px !important;
        max-width: 95vw !important;
        right: auto !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        border-radius: 12px 12px 0 0;
        bottom: 0 !important;
    }
    
    .chat-popup.minimized {
        width: auto !important;
        right: 15px !important;
        left: auto !important;
        transform: none !important;
        bottom: 15px !important;
    }
}
</style>
