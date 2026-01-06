<template>
  <div v-if="isOpen" class="video-call-overlay d-flex align-items-center justify-content-center">
    <div class="video-call-modal shadow-lg text-white p-4 text-center border border-secondary shadow-primary">
      
      <!-- Incoming Call UI -->
      <div v-if="callStatus === 'incoming'" class="animate__animated animate__pulse animate__infinite">
        <div class="user-info mb-4">
          <img :src="getAvatar(callerInfo?.avatar)" class="rounded-circle avatar-120 mb-3 border border-primary p-1 pulse-avatar" />
          <h3>{{ callerInfo?.name || 'Unknown User' }}</h3>
          <p class="text-primary fw-bold">{{ callerInfo?.type === 'voice' ? 'Cuộc gọi thoại đến...' : 'Cuộc gọi video đến...' }}</p>
        </div>
        <div class="d-flex justify-content-center gap-4">
          <button @click="acceptCall" class="btn btn-success btn-circle-lg shadow-green animate__animated animate__pulse animate__infinite">
            <i class="ri-phone-fill"></i>
          </button>
          <button @click="rejectCall" class="btn btn-danger btn-circle-lg shadow-red">
             <i class="ri-close-fill"></i>
          </button>
        </div>
      </div>

      <!-- Outgoing/Connecting/Active UI -->
      <div v-else class="video-call-content d-flex flex-column h-100">
        <!-- Top: Status & Timer -->
        <div class="call-header py-3">
            <span :class="['badge rounded-pill px-4 py-2 shadow-sm', statusBadgeClass]">
                <i :class="[callStatus === 'active' ? 'ri-record-circle-line pulse' : 'ri-signal-tower-line', 'me-2']"></i>
                {{ statusText }} 
                <span v-if="callStatus === 'active'" class="ms-2 fw-bold font-monospace">{{ formatDuration(callDuration) }}</span>
            </span>
        </div>

        <!-- Middle: Video Area -->
        <div class="call-body flex-grow-1 position-relative d-flex align-items-center justify-content-center overflow-hidden px-3">
          <!-- Video Mode -->
          <div v-if="callType === 'video'" class="remote-video-wrapper shadow-lg rounded-xl overflow-hidden bg-black w-100 h-100">
            <video ref="remoteVideo" autoplay playsinline class="remote-v"></video>
            
            <div v-if="callStatus === 'connecting' || callStatus === 'outgoing'" class="video-placeholder d-flex flex-column align-items-center justify-content-center text-white">
               <div class="spinner-grow text-primary mb-3" role="status"></div>
               <h5 class="text-white">{{ statusText }}</h5>
            </div>

            <div class="local-video-overlay shadow-lg border border-secondary rounded overflow-hidden">
               <video ref="localVideo" autoplay playsinline muted class="local-v-small"></video>
               <div class="overlay-label">Bạn</div>
            </div>
          </div>

          <!-- Voice Mode -->
          <div v-else class="voice-call-wrapper d-flex flex-column align-items-center justify-content-center w-100 h-100">
             <div class="voice-avatar-container mb-4">
                <div class="waves">
                    <div class="wave"></div>
                    <div class="wave"></div>
                    <div class="wave"></div>
                </div>
                <img :src="getAvatar(targetUser?.avatar || callerInfo?.avatar)" class="rounded-circle voice-avatar shadow-lg" />
             </div>
             <h2 class="text-white mb-2">{{ targetUser?.name || callerInfo?.name }}</h2>
             <span class="text-primary fw-bold">{{ statusText }}</span>
          </div>
        </div>

        <!-- Bottom: Controls -->
        <div class="call-footer py-4">
            <div class="call-controls d-flex justify-content-center gap-4">
                <button @click="toggleMic" :class="['btn-circle shadow-sm', micOn ? 'bg-white text-dark' : 'bg-danger text-white']" title="Microphone">
                    <i :class="micOn ? 'ri-mic-line' : 'ri-mic-off-line'"></i>
                </button>
                <button v-if="callType === 'video'" @click="toggleVideo" :class="['btn-circle shadow-sm', videoOn ? 'bg-white text-dark' : 'bg-danger text-white']" title="Camera">
                    <i :class="videoOn ? 'ri-vidicon-line' : 'ri-vidicon-off-line'"></i>
                </button>
                <button @click="endCall" class="btn-circle bg-danger text-white shadow-danger" title="Kết thúc">
                    <i class="ri-phone-fill rotate-135"></i>
                </button>
            </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue';
import Peer from 'simple-peer/simplepeer.min.js'; 
import signalRService from '../services/signalR';
import { Buffer } from 'buffer';

// Robust global polyfill for simple-peer (Vite compatible)
if (typeof window !== 'undefined') {
    if (!window.global) window.global = window;
    if (!window.process) window.process = { env: {} };
    if (!window.Buffer) window.Buffer = Buffer;
}

const isOpen = ref(false);
const callStatus = ref('idle');
const callType = ref('video'); // 'video' or 'voice'
const isInitiator = ref(true);
const targetUser = ref(null);
const callerInfo = ref({ id: null, name: 'Người dùng', avatar: null, type: 'video' });
const micOn = ref(true);
const videoOn = ref(true);

const localVideo = ref(null);
const remoteVideo = ref(null);

// Call History & Timer
const callDuration = ref(0); // in seconds
const callStartTime = ref(null);
let timerInterval = null;

const formatDuration = (seconds) => {
    if (seconds === 0) return '00:00';
    if (!seconds || seconds < 0) return '';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (h > 0) {
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};
let localStream = null;
let peer = null;
let currentCallId = null;
let signalingQueue = [];

const statusText = computed(() => {
    switch (callStatus.value) {
        case 'outgoing': return 'Đang đổ chuông...';
        case 'incoming': return 'Cuộc gọi đến...';
        case 'connecting': return 'Đang kết nối tín hiệu...';
        case 'active': return 'Cuộc gọi đang diễn ra';
        case 'idle': return 'Sẵn sàng';
        default: return 'Sẵn sàng';
    }
});

const statusBadgeClass = computed(() => {
    switch (callStatus.value) {
        case 'active': return 'bg-success';
        case 'connecting': return 'bg-warning text-dark';
        case 'outgoing': return 'bg-info';
        default: return 'bg-primary';
    }
});

// Audio for ringing
const ringtone = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
ringtone.loop = true;

const stopRingtone = () => {
    ringtone.pause();
    ringtone.currentTime = 0;
};

const getAvatar = (avatarPath) => {
    if (!avatarPath) return '/assets/images/user/1.jpg';
    if (String(avatarPath).includes('Uploads/')) {
        const idx = String(avatarPath).indexOf('Uploads/');
        const cleanPath = String(avatarPath).substring(idx);
        return `${import.meta.env.VITE_API_URL}/Chat/images/${cleanPath}`;
    }
    if (String(avatarPath).startsWith('http') || String(avatarPath).startsWith('/assets') || String(avatarPath).startsWith('assets')) return avatarPath;
    const baseUrl = import.meta.env.VITE_IMG_URL || '';
    return `${baseUrl}/${avatarPath}`;
};

// Helper: Bóc tách loại cuộc gọi từ Smart Tag trong tên
const parseSmartTag = (name) => {
    if (!name) return { name: 'Người dùng', type: null };
    let cleanName = name;
    let type = null;
    
    if (name.includes('@@VOICE@@')) {
        type = 'voice';
        cleanName = name.replace('@@VOICE@@', '').trim();
    } else if (name.includes('@@VIDEO@@')) {
        type = 'video';
        cleanName = name.replace('@@VIDEO@@', '').trim();
    }
    return { name: cleanName, type };
};

// Listen for signaling events
onMounted(() => {
    signalRService.on('IncomingCall', handleIncomingCall);
    
    // Server confirmation for caller
    signalRService.on('callinitiated', (args) => {
        const data = Array.isArray(args) ? args[1] : args;
        const id = data?.callId || data?.CallId || (Array.isArray(args) ? args[0] : null);
        if (id) {
            currentCallId = id;
            console.log('[VideoCall] SignalR: callinitiated set ID to', currentCallId);
        }
    });

    signalRService.on('callaccepted', handleCallAnswered);
    signalRService.on('callrejected', handleCallEnded);
    signalRService.on('callended', handleCallEnded);
    
    signalRService.on('CallAnswered', handleCallAnswered);
    signalRService.on('CallAccepted', handleCallAnswered); 
    signalRService.on('CallRejected', handleCallEnded);
    signalRService.on('CallEnded', handleCallEnded);
    
    signalRService.on('ReceiveWebRTCOffer', handleWebRTCOffer);
    signalRService.on('ReceiveWebRTCAnswer', handleWebRTCAnswer);
    signalRService.on('ReceiveICECandidate', handleICECandidate);
});

onUnmounted(() => {
    cleanup();
});

const getCurrentUserId = () => {
    try {
        const token = localStorage.getItem('token');
        if (!token) return null;
        const base64Url = token.split('.')[1];
        const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')));
        
        // Hỗ trợ mọi kiểu định danh ID trong JWT
        let id = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || 
                 decoded.nameid || decoded.sub || decoded.userId || decoded.id;
        
        // Làm sạch ID nếu chứa tiền tố 'user'
        if (id && typeof id === 'string' && id.startsWith('user')) {
            id = id.replace('user', '');
        }
        return id;
    } catch (e) { return null; }
};

// Logic: Initiation
const startCall = async (user, type = 'video') => {
    const myId = getCurrentUserId();
    const { name: cleanName, type: taggedType } = parseSmartTag(user.name);
    const finalType = taggedType || type;

    console.log(`[VideoCall] Attempting to ${finalType} call. MyID: ${myId}, TargetID: ${user.id}`);
    
    if (myId && String(user.id) === String(myId)) {
        alert('Bạn không thể gọi cho chính mình.');
        return;
    }
    
    targetUser.value = { ...user, name: cleanName };
    callType.value = finalType;
    isInitiator.value = true;
    isOpen.value = true;
    callStatus.value = 'outgoing';
    callDuration.value = 0;
    callStartTime.value = null;
    
    try {
        const constraints = { audio: true, video: finalType === 'video' };
        localStream = await navigator.mediaDevices.getUserMedia(constraints);
        await nextTick();
        if (localVideo.value) localVideo.value.srcObject = localStream;

        // Truyền cleanName sang server để người nhận bóc tách tag
        const res = await signalRService.initiateCall(user.id, finalType);
        if (res) {
            currentCallId = res.callId || res.CallId || res;
            console.log('[VideoCall] Initiator logic: CallID set to', currentCallId);
        }
    } catch (err) {
        console.error('[VideoCall] Media Error:', err);
        cleanup();
    }
};

// Logic: Receiving
const handleIncomingCall = (args) => {
    const data = Array.isArray(args) ? args[0] : args;
    const myId = getCurrentUserId();
    let cid = data.callerId || data.CallerId || (Array.isArray(args) ? args[0] : null);
    
    // Ưu tiên bóc tách type từ tên người gọi (Smart Tag)
    const { name: cleanName, type: taggedType } = parseSmartTag(data.callerName || data.CallerName);
    const finalType = taggedType || data.type || data.Type || 'video';

    // Làm sạch CID (vd: user2 -> 2)
    if (cid && typeof cid === 'string' && cid.startsWith('user')) {
        cid = cid.replace('user', '');
    }

    console.log(`[VideoCall] Incoming Check. Caller: ${cleanName}, Type: ${finalType}, MYID: ${myId}`);

    // Nếu mình chính là người gọi đi, bỏ qua thông báo cuộc gọi đến
    if (myId && cid && String(myId) === String(cid)) {
        console.log('[VideoCall] Skipping loopback incoming call');
        return;
    }

    callerInfo.value = { 
        id: cid, 
        name: cleanName, 
        avatar: data.callerAvatar || data.CallerAvatar || null,
        type: finalType
    };
    callType.value = finalType;
    currentCallId = data.callId || data.CallId || (Array.isArray(args) ? args[1] : null);
    isInitiator.value = false;
    
    isOpen.value = true;
    callStatus.value = 'incoming';
    ringtone.play().catch(e => {
        console.warn('Autoplay blocked ringtone');
    });
};

const acceptCall = async () => {
    if (callStatus.value === 'connecting' || callStatus.value === 'active') return;
    
    stopRingtone();
    callStatus.value = 'connecting';
    try {
        const constraints = { audio: true, video: callType.value === 'video' };
        localStream = await navigator.mediaDevices.getUserMedia(constraints);
        await nextTick();
        if (localVideo.value) localVideo.value.srcObject = localStream;

        const targetId = callerInfo.value?.id;
        console.log(`[VideoCall] Receiver logic: Answering ${callType.value} call`, currentCallId, 'to', targetId);
        
        // Setup Peer as receiver FIRST, then send Answer
        setupPeer(false, targetId);
        
        await signalRService.answerCall(currentCallId, targetId, true);
    } catch (err) {
        console.error('[VideoCall] Accept Error:', err);
        cleanup();
    }
};

const rejectCall = async () => {
    stopRingtone();
    await signalRService.answerCall(currentCallId, callerInfo.value?.id || '', false);
    cleanup();
};

// Peer Connection Logic
const handleCallAnswered = (args) => {
    console.log('[VideoCall] SignalR: CallAccepted/Answered received:', args);
    
    // 1. Chỉ xử lý nếu mình là người gọi đi
    if (!isInitiator.value) {
        console.log('[VideoCall] Ignoring CallAnswered because we are the receiver');
        return;
    }

    // 2. Chống trùng lặp: Nếu đã bắt đầu kết nối thì bỏ qua các tín hiệu chấp nhận sau đó
    if (callStatus.value === 'connecting' || callStatus.value === 'active') {
        console.log('[VideoCall] Connection already in progress, ignoring duplicate signal');
        return;
    }

    const data = Array.isArray(args) ? (args[1] || args[0]) : args; 
    
    // 3. Kiểm tra trạng thái chấp nhận (mặc định true trừ khi server báo false)
    let accepted = true;
    if (data === false || (data && (data.accepted === false || data.Accepted === false))) {
        accepted = false;
    }
    
    if (!accepted) {
        console.log('[VideoCall] Call was explicitly rejected');
        cleanup();
        return;
    }
    
    stopRingtone();
    callStatus.value = 'connecting';
    
    // 4. Lấy ID của người vừa bắt máy
    const otherId = targetUser.value?.id || data?.targetId || data?.TargetId || data?.receiverId || data?.ReceiverId || (Array.isArray(args) ? args[0] : null);
    
    console.log(`[VideoCall] Role: Initiator. Target: ${otherId}. CallID: ${currentCallId}`);
    if (otherId) {
        setupPeer(true, otherId);
    }
};

const extractSignalingData = (args) => {
    console.log('[VideoCall] Raw signaling data received:', JSON.parse(JSON.stringify(args)));
    let current = args;
    
    // 1. Chỉ lấy phần tử đầu tiên nếu là mảng bọc đơn giản
    if (Array.isArray(current) && current.length === 1) {
        current = current[0];
    }
    
    // 2. Nếu là mảng [ID, DATA], lấy DATA
    if (Array.isArray(current) && current.length >= 2) {
        // Kiểm tra xem phần tử đầu có giống ID không (chuỗi ngắn)
        if (typeof current[0] === 'string' && current[0].length < 50) {
            current = current[1];
        } else {
            current = current[0];
        }
    }

    // 3. Xử lý chuỗi JSON lồng nhau
    const tryParse = (val) => {
        if (typeof val !== 'string') return val;
        try { return JSON.parse(val); } catch(e) { return val; }
    };

    current = tryParse(current);

    // 4. Tìm kiếm sâu vào các trường phổ biến
    if (current && typeof current === 'object') {
        // Nếu đã đúng định dạng WebRTC (có type hoặc candidate)
        if (current.type || current.candidate || current.sdp) {
            console.log('[VideoCall] Found valid signal structure at top level');
            return current;
        }

        // Tìm trong các trường bọc (Bổ sung 'offer' và 'answer' theo log thực tế)
        const possibleFields = ['offer', 'answer', 'signal', 'Signal', 'data', 'Data', 'candidate', 'Candidate'];
        for (const f of possibleFields) {
            if (current[f]) {
                const nested = tryParse(current[f]);
                if (nested && (nested.type || nested.candidate || nested.sdp)) {
                    console.log(`[VideoCall] Found valid signal in field: ${f}`);
                    return nested;
                }
            }
        }
    }
    
    console.warn('[VideoCall] Could not find standard WebRTC structure, returning as-is:', current);
    return current;
};

const handleWebRTCOffer = (args) => {
    console.log('[VideoCall] SignalR: WebRTCOffer received');
    try {
        const rawData = extractSignalingData(args);
        const offer = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
        
        // Sync CallType từ Offer (Trường hợp người nhận chưa biết là voice hay video)
        if (offer && offer.callType && callType.value !== offer.callType) {
            console.log(`[VideoCall] Syncing CallType from Offer: ${offer.callType}`);
            callType.value = offer.callType;
        }

        if (peer && !peer.destroyed) {
            peer.signal(offer);
        } else {
            signalingQueue.push(offer);
        }
    } catch (e) { console.error('[VideoCall] Offer Error:', e); }
};

const handleWebRTCAnswer = (args) => {
    console.log('[VideoCall] SignalR: WebRTCAnswer received');
    try {
        const rawData = extractSignalingData(args);
        const answer = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
        
        // Sync CallType từ Answer
        if (answer && answer.callType && callType.value !== answer.callType) {
            callType.value = answer.callType;
        }

        console.log('[VideoCall] Signaling: Applying answer to peer');
        if (peer && !peer.destroyed) {
            peer.signal(answer);
        } else {
            console.log('[VideoCall] Peer not ready, queuing answer');
            signalingQueue.push(answer);
        }
    } catch (e) { console.error('[VideoCall] Answer Error:', e); }
};

const handleICECandidate = (args) => {
    try {
        const rawData = extractSignalingData(args);
        const candidate = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
        if (peer && !peer.destroyed) {
            peer.signal(candidate);
        } else {
            signalingQueue.push(candidate);
        }
    } catch (e) { }
};

const setupPeer = (initiatorRole, otherUserId) => {
    console.log(`[VideoCall] setupPeer: role=${initiatorRole ? 'initiator' : 'receiver'}, target=${otherUserId}`);
    if (peer) {
        console.log('[VideoCall] Destroying existing peer before new setup');
        peer.destroy();
    }

    try {
        peer = new Peer({
            initiator: initiatorRole,
            stream: localStream,
            trickle: false, // Tắt trickle để gửi 1 gói SDP duy nhất, ổn định hơn trên SignalR
            config: { 
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'stun:stun1.l.google.com:19302' },
                    { urls: 'stun:stun2.l.google.com:19302' },
                    { urls: 'stun:stun3.l.google.com:19302' },
                    { urls: 'stun:stun4.l.google.com:19302' },
                    { urls: 'stun:global.stun.twilio.com:3478' }
                ] 
            }
        });

        console.log('[VideoCall] Peer instance created');

        // Process queued signals
        if (signalingQueue.length > 0) {
            console.log(`[VideoCall] Processing ${signalingQueue.length} queued signals`);
            signalingQueue.forEach(sig => peer.signal(sig));
            signalingQueue = [];
        }

        peer.on('signal', data => {
            console.log('[VideoCall] Peer Event: signal', data.type || 'candidate');
            
            // Piggyback CallType vào mọi gói tin signal để chắc chắn 2 bên đồng bộ UI
            data.callType = callType.value;

            if (data.type === 'offer') {
                signalRService.sendWebRTCOffer(otherUserId, data);
            } else if (data.type === 'answer') {
                signalRService.sendWebRTCAnswer(otherUserId, data);
            } else if (data.candidate) {
                signalRService.sendICECandidate(otherUserId, data);
            }
        });

        peer.on('connect', () => {
            console.log('[VideoCall] Peer Event: connect (P2P established)');
        });

        peer.on('stream', stream => {
            console.log('[VideoCall] Peer Event: stream (Remote stream received!)');
            callStatus.value = 'active';
            callStartTime.value = Date.now();
            
            // Start duration timer
            if (timerInterval) clearInterval(timerInterval);
            callDuration.value = 0;
            timerInterval = setInterval(() => {
                callDuration.value++;
            }, 1000);

            nextTick(() => {
                const videoEl = remoteVideo.value;
                if (videoEl) {
                    console.log('[VideoCall] Attaching remote stream to video element');
                    videoEl.srcObject = stream;
                    
                    const playVideo = () => {
                        videoEl.play().then(() => {
                            console.log('[VideoCall] Remote video playing successfully');
                        }).catch(err => {
                            console.warn('[VideoCall] Autoplay blocked, retrying...', err);
                            setTimeout(playVideo, 1000);
                        });
                    };
                    playVideo();
                } else {
                    console.error('[VideoCall] remoteVideo element NOT FOUND in DOM!');
                }
            });
        });

        peer.on('error', err => {
            console.error('[VideoCall] Peer Event: error', err);
            if (err.code === 'ERR_CONNECTION_FAILURE' || String(err).includes('connection failure')) {
                console.log('[VideoCall] Connection failure detected, cleaning up...');
                cleanup();
            }
        });
        
        peer.on('close', () => {
            console.log('[VideoCall] Peer Event: close');
            cleanup();
        });
    } catch (err) {
        console.error('[VideoCall] setupPeer Exception:', err);
    }
};

const handleCallEnded = () => {
    console.log('[VideoCall] Call ended event received');
    cleanup();
};

const endCall = async () => {
    const id = targetUser.value?.id || callerInfo.value?.id;
    if (id) {
        try {
            await signalRService.endCall(id);
        } catch (err) {
            console.warn('[VideoCall] EndCall invoke failed (possibly already ended):', err);
        }
    }
    cleanup();
};

const cleanup = () => {
    // Calculate call summary before clearing
    const duration = callDuration.value;
    const startTime = callStartTime.value;
    const finalStatus = callStatus.value;
    const otherParticipantId = targetUser.value?.id || callerInfo.value?.id;
    
    // Stop Timer
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;

    stopRingtone();
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        localStream = null;
    }
    if (peer) {
        peer.destroy();
        peer = null;
    }

    // Gửi lịch sử cuộc gọi vào đoạn chat
    if (otherParticipantId && (finalStatus === 'active' || finalStatus === 'outgoing' || finalStatus === 'incoming' || finalStatus === 'connecting')) {
        saveCallLog(otherParticipantId, finalStatus, duration);
    }

    callStatus.value = 'idle';
    isOpen.value = false;
    currentCallId = null;
    callerInfo.value = { id: null, name: 'Người dùng', avatar: null };
    targetUser.value = null;
    signalingQueue = [];
    isInitiator.value = true;
};

// Hàm gửi log cuộc gọi vào chat
const saveCallLog = async (targetId, status, durationSec) => {
    try {
        let content = '';
        const callLabel = callType.value === 'voice' ? 'Cuộc gọi thoại' : 'Cuộc gọi video';
        
        if (status === 'active') {
            const timeStr = formatDuration(durationSec);
            content = `[CALL_SUCCESS] ${callLabel} (${timeStr})`;
        } else if (status === 'outgoing') {
            content = `[CALL_MISSED] ${callLabel} đi không thành công`;
        } else if (status === 'incoming') {
            content = `[CALL_MISSED] Đã nhỡ ${callLabel}`;
        } else if (status === 'connecting') {
            content = `[CALL_FAILED] ${callLabel} không thành công`;
        } else {
            return;
        }

        await signalRService.connection.invoke('SendMessage', {
            receiverId: String(targetId),
            content: content,
            messageType: 0
        });
    } catch (e) {
        console.warn('[VideoCall] Failed to save call log:', e);
    }
};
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

.video-call-modal {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 95vw;
    max-width: 1000px;
    height: 90vh; 
    background: rgba(15, 23, 42, 0.98);
    backdrop-filter: blur(20px);
    z-index: 9999;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 24px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

.video-call-content {
    display: flex;
    flex-direction: column;
    height: 100%;
}

.call-header, .call-footer {
    flex-shrink: 0;
    z-index: 100;
}

.call-body {
    flex: 1;
    min-height: 0; /* Quan trọng để flex-grow hoạt động đúng trong flex cha */
}

.remote-video-wrapper {
    position: relative;
    border-radius: 20px;
    background: #000;
}

.remote-v {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.local-video-overlay {
    position: absolute;
    bottom: 20px;
    right: 20px;
    width: 160px;
    height: 100px;
    z-index: 10;
    background: #000;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
}

.local-v-small {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.overlay-label {
    position: absolute;
    top: 8px;
    left: 8px;
    background: rgba(0,0,0,0.6);
    color: white;
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 4px;
    backdrop-filter: blur(4px);
}

.btn-circle {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    border: none;
    cursor: pointer;
}

.btn-circle:hover { transform: scale(1.15); }
.rotate-135 { transform: rotate(135deg); }
.avatar-120 { width: 120px; height: 120px; object-fit: cover; }

.overlay-center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
}

.shadow-primary { box-shadow: 0 0 30px rgba(0, 123, 255, 0.3); }
.shadow-success { box-shadow: 0 0 20px rgba(40, 167, 69, 0.4); }
.shadow-danger { box-shadow: 0 0 20px rgba(220, 53, 69, 0.4); }
.shadow-warning { box-shadow: 0 0 20px rgba(255, 193, 7, 0.4); }

.pulse { animation: pulse-red 2s infinite; }
@keyframes pulse-red {
    0% { transform: scale(0.95); opacity: 0.9; }
    70% { transform: scale(1); opacity: 1; }
    100% { transform: scale(0.95); opacity: 0.9; }
}

.local-status-label {
    position: absolute;
    bottom: 5px;
    left: 5px;
    font-size: 10px;
    background: rgba(0,0,0,0.5);
    padding: 2px 5px;
    border-radius: 3px;
}

.connection-status-bar {
    display: flex;
    align-items: center;
    justify-content: center;
}

.badge {
    padding: 5px 12px;
    border-radius: 20px;
}
</style>
