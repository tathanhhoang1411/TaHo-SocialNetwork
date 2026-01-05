<template>
  <div v-if="isOpen" class="video-call-overlay d-flex align-items-center justify-content-center">
    <div class="video-call-card shadow-lg bg-dark text-white rounded-lg p-4 text-center border border-secondary shadow-primary">
      
      <!-- Incoming Call UI -->
      <div v-if="callStatus === 'incoming'" class="animate__animated animate__pulse animate__infinite">
        <div class="user-info mb-4">
          <img :src="getAvatar(callerInfo?.avatar)" class="rounded-circle avatar-120 mb-3 border border-primary p-1" />
          <h3>{{ callerInfo?.name || 'Unknown User' }}</h3>
          <p class="text-primary fw-bold">Cuộc gọi video đến...</p>
        </div>
        <div class="d-flex justify-content-center gap-4">
          <button @click="acceptCall" class="btn btn-success btn-circle-lg">
            <i class="ri-phone-fill"></i>
          </button>
          <button @click="rejectCall" class="btn btn-danger btn-circle-lg">
             <i class="ri-close-fill"></i>
          </button>
        </div>
      </div>

      <!-- Outgoing/Connecting/Active UI -->
      <div v-else class="h-100 w-100 d-flex flex-column">
        <div class="video-grid mb-3">
          <!-- Remote Video -->
          <div class="remote-video-container bg-black rounded">
             <video ref="remoteVideo" autoplay playsinline class="remote-v"></video>
             <div v-if="callStatus === 'outgoing'" class="calling-status overlay-center">
                 <p class="animate__animated animate__flash animate__infinite">Đang gọi cho {{ targetUser?.name }}...</p>
             </div>
             <div v-if="callStatus === 'connecting'" class="calling-status overlay-center">
                 <p>Đang kết nối...</p>
             </div>
          </div>
          <!-- Local Video (Self) -->
          <div class="local-video-container bg-dark-soft rounded shadow border border-secondary">
             <video ref="localVideo" autoplay playsinline muted class="local-v"></video>
          </div>
        </div>

        <div class="call-controls d-flex justify-content-center gap-3">
            <button @click="toggleMic" :class="['btn btn-circle', micOn ? 'btn-light' : 'btn-danger']">
                <i :class="micOn ? 'ri-mic-line' : 'ri-mic-off-line'"></i>
            </button>
            <button @click="toggleVideo" :class="['btn btn-circle', videoOn ? 'btn-light' : 'btn-danger']">
                <i :class="videoOn ? 'ri-vidicon-line' : 'ri-vidicon-off-line'"></i>
            </button>
            <button @click="endCall" class="btn btn-danger btn-circle">
                <i class="ri-phone-fill rotate-135"></i>
            </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import Peer from 'simple-peer/simplepeer.min.js'; // Use minified version for browser
import signalRService from '../services/signalR';

const isOpen = ref(false);
const callStatus = ref(''); // incoming, outgoing, connecting, active
const callerInfo = ref(null);
const targetUser = ref(null);
const micOn = ref(true);
const videoOn = ref(true);

const localVideo = ref(null);
const remoteVideo = ref(null);
let localStream = null;
let peer = null;
let currentCallId = null;

// Audio for ringing
const ringtone = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
ringtone.loop = true;

const getAvatar = (a) => a || '/assets/images/user/1.jpg';

// Listen for signaling events
onMounted(() => {
    signalRService.on('IncomingCall', handleIncomingCall);
    signalRService.on('CallAnswered', handleCallAnswered);
    signalRService.on('CallRejected', handleCallEnded);
    signalRService.on('CallEnded', handleCallEnded);
    signalRService.on('ReceiveWebRTCOffer', handleWebRTCOffer);
    signalRService.on('ReceiveWebRTCAnswer', handleWebRTCAnswer);
    signalRService.on('ReceiveICECandidate', handleICECandidate);
});

onUnmounted(() => {
    cleanup();
});

// Logic: Initiation
const startCall = async (user) => {
    targetUser.value = user;
    isOpen.value = true;
    callStatus.value = 'outgoing';
    
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        await nextTick();
        if (localVideo.value) localVideo.value.srcObject = localStream;

        const callId = await signalRService.initiateCall(user.id);
        currentCallId = callId;
        console.log('[VideoCall] Initiated Call ID:', callId);
    } catch (err) {
        console.error('[VideoCall] Media Error:', err);
        alert('Không thể truy cập camera/micro.');
        cleanup();
    }
};

// Logic: Receiving
const handleIncomingCall = (data) => {
    console.log('[VideoCall] Incoming:', data);
    callerInfo.value = { 
        id: data.callerId || data.CallerId, 
        name: data.callerName || data.CallerName, 
        avatar: data.callerAvatar || data.CallerAvatar 
    };
    currentCallId = data.callId || data.CallId;
    isOpen.value = true;
    callStatus.value = 'incoming';
    ringtone.play();
};

const acceptCall = async () => {
    ringtone.pause();
    callStatus.value = 'connecting';
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        await nextTick();
        if (localVideo.value) localVideo.value.srcObject = localStream;

        await signalRService.answerCall(currentCallId, callerInfo.value.id, true);
        
        // Setup Peer as receiver (initiator: false)
        setupPeer(false, callerInfo.value.id);
    } catch (err) {
        console.error('[VideoCall] Accept Error:', err);
        cleanup();
    }
};

const rejectCall = async () => {
    ringtone.pause();
    await signalRService.answerCall(currentCallId, callerInfo.value?.id || '', false);
    cleanup();
};

// Peer Connection Logic
const setupPeer = (isInitiator, otherUserId) => {
    if (peer) peer.destroy();

    peer = new Peer({
        initiator: isInitiator,
        stream: localStream,
        trickle: true,
        config: { 
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:global.stun.twilio.com:3478' }
            ] 
        }
    });

    peer.on('signal', data => {
        if (data.type === 'offer') {
            signalRService.sendWebRTCOffer(otherUserId, data);
        } else if (data.type === 'answer') {
            signalRService.sendWebRTCAnswer(otherUserId, data);
        } else if (data.candidate) {
            signalRService.sendICECandidate(otherUserId, data);
        }
    });

    peer.on('stream', stream => {
        console.log('[VideoCall] Received Remote Stream');
        callStatus.value = 'active';
        if (remoteVideo.value) {
            remoteVideo.value.srcObject = stream;
        }
    });

    peer.on('error', err => console.error('[VideoCall] Peer Error:', err));
    peer.on('close', () => cleanup());
};

const handleCallAnswered = (data) => {
    console.log('[VideoCall] Target answered:', data);
    if (!data.accepted) {
        alert('Người nhận đã từ chối cuộc gọi.');
        cleanup();
        return;
    }
    callStatus.value = 'connecting';
    // Caller starts signal after target accepts
    setupPeer(true, targetUser.value.id);
};

const handleWebRTCOffer = (data) => {
    console.log('[VideoCall] Received Offer');
    const offer = typeof data === 'string' ? JSON.parse(data) : data;
    if (peer) peer.signal(offer);
};

const handleWebRTCAnswer = (data) => {
    console.log('[VideoCall] Received Answer');
    const answer = typeof data === 'string' ? JSON.parse(data) : data;
    if (peer) peer.signal(answer);
};

const handleICECandidate = (data) => {
    const candidate = typeof data === 'string' ? JSON.parse(data) : data;
    if (peer) peer.signal(candidate);
};

const handleCallEnded = () => {
    cleanup();
};

const endCall = () => {
    const id = targetUser.value?.id || callerInfo.value?.id;
    if (id) signalRService.endCall(id);
    cleanup();
};

const cleanup = () => {
    isOpen.value = false;
    callStatus.value = '';
    ringtone.pause();
    ringtone.currentTime = 0;
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        localStream = null;
    }
    if (peer) {
        peer.destroy();
        peer = null;
    }
    currentCallId = null;
    callerInfo.value = null;
    targetUser.value = null;
};

// UI Helpers
const toggleMic = () => {
    micOn.value = !micOn.value;
    if (localStream) {
        localStream.getAudioTracks()[0].enabled = micOn.value;
    }
};

const toggleVideo = () => {
    videoOn.value = !videoOn.value;
    if (localStream) {
        localStream.getVideoTracks()[0].enabled = videoOn.value;
    }
};

defineExpose({ startCall });
</script>

<style scoped>
.video-call-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.85);
    z-index: 9999;
}

.video-call-card {
    width: 90%;
    max-width: 800px;
    height: 80vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
}

.video-grid {
    flex: 1;
    position: relative;
    display: flex;
    gap: 10px;
}

.remote-video-container {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    position: relative;
}

.remote-v {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.local-video-container {
    position: absolute;
    bottom: 20px;
    right: 20px;
    width: 180px;
    height: 120px;
    z-index: 10;
    overflow: hidden;
}

.local-v {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.btn-circle-lg {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
}

.btn-circle {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
}

.rotate-135 { transform: rotate(135deg); }

.avatar-120 { width: 120px; height: 120px; object-fit: cover; }

.overlay-center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
}

.shadow-primary {
    box-shadow: 0 0 30px rgba(0, 123, 255, 0.3);
}
</style>
