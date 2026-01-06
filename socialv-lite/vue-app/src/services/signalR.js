import * as signalR from '@microsoft/signalr'

class SignalRService {
    connection = null
    callbacks = []
    lastMessage = null

    async startConnection() {
        if (this.connection) {
            await this.stopConnection()
        }

        const token = localStorage.getItem('token')
        if (!token) {
            console.warn('[SignalR] No token found, postponing connection...')
            return
        }

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl(import.meta.env.VITE_HUB_URL, {
                accessTokenFactory: () => localStorage.getItem('token')
            })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Trace)
            .build()

        this.connection.onreconnecting((error) => console.warn('[SignalR] Reconnecting...', error))
        this.connection.onreconnected((id) => console.log('[SignalR] Reconnected. ID:', id))
        this.connection.onclose((error) => console.error('[SignalR] Connection closed.', error))

        const handleIncoming = (eventName, ...args) => {
            console.log(`[SignalR] Event Fired: ${eventName}:`, args)
            // Nếu có nhiều đối số (vd: senderId, data), truyền cả mảng. Nếu chỉ 1, truyền đối tượng đó.
            const message = args.length === 1 ? args[0] : args;
            this.lastMessage = message
            this._triggerEvent(eventName, message)
        }

        const names = [
            'ReceiveMessage', 'receiveMessage', 'NewMessage', 'newMessage',
            'MessageReceived', 'messageReceived', 'ChatUpdate', 'chatUpdate',
            'Receive', 'receive', 'Message', 'message', 'Send', 'send',
            'IncomingCall', 'ReceiveWebRTCOffer', 'ReceiveWebRTCAnswer', 'ReceiveICECandidate',
            'CallAnswered', 'CallRejected', 'CallEnded',
            'callinitiated', 'callaccepted', 'callrejected', 'callended',
            'CallInitiated', 'CallAccepted', 'CallRejected', 'CallEnded'
        ]
        names.forEach(name => this.connection.on(name, (...args) => handleIncoming(name, ...args)))

        try {
            let identity = 'unknown'
            try {
                const token = localStorage.getItem('token')
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                identity = decoded.userId || decoded.nameid || decoded.UserID || decoded.id || decoded.sub || 'unknown'
            } catch (e) { }

            await this.connection.start()
            console.log('SignalR Connected. ID:', this.connection.connectionId)

            if (identity !== 'unknown') {
                await this.joinUserGroup(identity)
            }
            window.signalRService = this
        } catch (err) {
            console.error('SignalR Start Error:', err)
            setTimeout(() => this.startConnection(), 5000)
        }
    }

    async joinUserGroup(userId) {
        if (this.connection && this.connection.state === 'Connected') {
            try {
                await this.connection.invoke('JoinUserGroup', String(userId))
                console.log(`[SignalR] Joined identity group: User_${userId}`)
            } catch (err) { console.warn('[SignalR] JoinUserGroup failed:', err) }
        }
    }

    async joinConversation(conversationId) {
        if (this.connection && this.connection.state === 'Connected') {
            try {
                await this.connection.invoke('JoinConversation', String(conversationId))
                console.log(`[SignalR] Joined conversation group: Conversation_${conversationId}`)
            } catch (err) { console.warn('[SignalR] JoinConversation failed:', err) }
        }
    }

    async leaveConversation(conversationId) {
        if (this.connection && this.connection.state === 'Connected') {
            try { await this.connection.invoke('LeaveConversation', String(conversationId)) } catch (err) { }
        }
    }

    async stopConnection() {
        if (this.connection) {
            try {
                await this.connection.stop()
                console.log('SignalR Disconnected.')
            } catch (err) { } finally { this.connection = null }
        }
    }

    // Video Call Methods
    async initiateCall(targetUserId, type = 'video') {
        return await this.connection.invoke('InitiateCall', String(targetUserId), type)
    }

    async sendWebRTCOffer(targetUserId, offer) {
        await this.connection.invoke('SendWebRTCOffer', String(targetUserId), JSON.stringify(offer))
    }

    async sendWebRTCAnswer(targetUserId, answer) {
        await this.connection.invoke('SendWebRTCAnswer', String(targetUserId), JSON.stringify(answer))
    }

    async sendICECandidate(targetUserId, candidate) {
        await this.connection.invoke('SendICECandidate', String(targetUserId), JSON.stringify(candidate))
    }

    async answerCall(callId, callerId, accept) {
        await this.connection.invoke('AnswerCall', String(callId), String(callerId), accept)
    }

    async endCall(targetUserId) {
        await this.connection.invoke('EndCall', String(targetUserId))
    }

    onReceiveMessage(callback) {
        this.on('ReceiveMessage', callback)
        this.on('receiveMessage', callback)
        this.on('newMessage', callback)
        // Compatibility with old code that used the callbacks array
        this.callbacks.push(callback)
    }

    offReceiveMessage(callback) {
        this.off('ReceiveMessage', callback)
        this.off('receiveMessage', callback)
        this.off('newMessage', callback)
        this.callbacks = this.callbacks.filter(cb => cb !== callback)
    }

    _eventCallbacks = {}

    on(eventName, callback) {
        if (!this._eventCallbacks[eventName]) this._eventCallbacks[eventName] = []
        this._eventCallbacks[eventName].push(callback)
    }

    off(eventName, callback) {
        if (!this._eventCallbacks[eventName]) return;
        this._eventCallbacks[eventName] = this._eventCallbacks[eventName].filter(cb => cb !== callback)
    }

    // Wrap handleIncoming to use the new event system
    _triggerEvent(eventName, data) {
        if (this._eventCallbacks[eventName]) {
            this._eventCallbacks[eventName].forEach(cb => cb(data))
        }
        // Legacy support
        if (['ReceiveMessage', 'receiveMessage', 'newMessage'].includes(eventName)) {
            this.callbacks.forEach(cb => cb(data))
        }
    }
}

// Update handleIncoming in startConnection to use _triggerEvent
// I'll do this in a multi_replace later if needed, but for now I'll just rewrite startConnection better
export default new SignalRService()
