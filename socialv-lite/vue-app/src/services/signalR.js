import * as signalR from '@microsoft/signalr'
import { store } from '../store'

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
            return
        }

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl(import.meta.env.VITE_HUB_URL, {
                accessTokenFactory: () => localStorage.getItem('token')
            })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Trace)
            .build()

        this.connection.onreconnecting((error) => { })
        this.connection.onreconnected((id) => { })
        this.connection.onclose((error) => { })

        const handleIncoming = (eventName, ...args) => {
            // High-visibility global log
            console.log(`%c[SignalR] Received Event: ${eventName}`, 'color: #00ff00; font-weight: bold;', args)

            const message = args.length === 1 ? args[0] : args;
            this.lastMessage = message

            // Global online status handling
            const ev = eventName.toLowerCase()
            if (ev === 'receiveonlineusers') {
                store.setOnlineUsers(message)
            } else if (ev === 'useronline') {
                store.setUserOnline(message)
            } else if (ev === 'useroffline') {
                store.setUserOffline(message)
            }

            this._triggerEvent(eventName, message)
        }

        const names = [
            'receivemessage', 'newmessage', 'messagereceived', 'chatupdate',
            'messageread', 'readstatusupdate', 'receivereadstatus',
            'receivetyping', 'typingstatus', 'usertyping', 'ontyping', 'ReceiveTypingStatus', 'receivetypingstatus',
            'receive', 'message', 'send',
            'IncomingCall', 'incomingcall', 'ReceiveWebRTCOffer', 'receivewebrtcoffer',
            'ReceiveWebRTCAnswer', 'receivewebrtcanswer', 'ReceiveICECandidate', 'receiveicecandidate',
            'CallAnswered', 'CallAccepted', 'CallRejected', 'CallEnded', 'HangUp', 'RejectCall',
            'callanswered', 'callaccepted', 'callrejected', 'callended', 'hangup', 'rejectcall',
            'callinitiated', 'CallInitiated',
            'receivenotification', 'ReceiveNotification',
            'ReceiveOnlineUsers', 'receiveonlineusers', 'UserOnline', 'useronline', 'UserOffline', 'useroffline'
        ]
        names.forEach(name => this.connection.on(name, (...args) => handleIncoming(name, ...args)))

        try {
            let identity = 'unknown'
            try {
                const token = localStorage.getItem('token')
                if (token) {
                    const base64Url = token.split('.')[1]
                    const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                    console.log('[SignalR] Current User JWT Payload:', decoded)

                    // Unified extraction logic
                    identity = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
                        decoded.nameid || decoded.sub || decoded.userId || decoded.id || decoded.UserID || decoded.Id;

                    if (identity && typeof identity === 'string' && identity.startsWith('user')) {
                        identity = identity.replace('user', '');
                    }
                }
            } catch (e) { }

            await this.connection.start()

            if (identity && identity !== 'unknown') {
                console.log('[SignalR] Authenticated as User:', identity)
                await this.joinUserGroup(identity)
            }
            window.signalRService = this
        } catch (err) {
            setTimeout(() => this.startConnection(), 5000)
        }
    }

    async joinUserGroup(userId) {
        if (this.connection && this.connection.state === 'Connected') {
            try {
                await this.connection.invoke('JoinUserGroup', String(userId))
            } catch (err) { }
        }
    }

    async joinConversation(conversationId) {
        if (this.connection && this.connection.state === 'Connected') {
            try {
                await this.connection.invoke('JoinConversation', String(conversationId))
            } catch (err) { }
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
            } catch (err) { } finally { this.connection = null }
        }
    }

    async sendTypingStatus(targetUserId, conversationId, isTyping) {
        if (this.connection && this.connection.state === 'Connected') {
            try {
                await this.connection.invoke('SendTypingStatus', String(targetUserId), String(conversationId || '0'), isTyping)
            } catch (err) { }
        }
    }
    
    // Video Call Methods
    async initiateCall(targetUserId, type = 'video') {
        console.log(`[SignalR] Invoking InitiateCall to ${targetUserId} (${type})`)
        return await this.connection.invoke('InitiateCall', String(targetUserId), type)
    }

    async sendWebRTCOffer(targetUserId, offer) {
        console.log(`[SignalR] Invoking SendWebRTCOffer to ${targetUserId}`)
        await this.connection.invoke('SendWebRTCOffer', String(targetUserId), JSON.stringify(offer))
    }

    async sendWebRTCAnswer(targetUserId, answer) {
        console.log(`[SignalR] Invoking SendWebRTCAnswer to ${targetUserId}`)
        await this.connection.invoke('SendWebRTCAnswer', String(targetUserId), JSON.stringify(answer))
    }

    async sendICECandidate(targetUserId, candidate) {
        // Log sparingly for candidates
        await this.connection.invoke('SendICECandidate', String(targetUserId), JSON.stringify(candidate))
    }

    async answerCall(callId, callerId, accept) {
        console.log(`[SignalR] Invoking AnswerCall to ${callerId} (Accept: ${accept}, CallID: ${callId})`)
        try {
            await this.connection.invoke('AnswerCall', String(callId), String(callerId), accept)
        } catch (err) {
            console.warn('[SignalR] AnswerCall failed, trying lowercase:', err.message)
            await this.connection.invoke('answercall', String(callId), String(callerId), accept)
        }
    }

    async endCall(targetUserId, callId = '') {
        console.log(`[SignalR] Invoking EndCall to ${targetUserId} with callId ${callId}`)
        try {
            await this.connection.invoke('EndCall', String(targetUserId), String(callId))
        } catch (err) {
            console.warn('[SignalR] EndCall failed, trying lowercase:', err.message)
            await this.connection.invoke('endcall', String(targetUserId), String(callId))
        }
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

    onReceiveNotification(callback) {
        this.on('ReceiveNotification', callback)
    }

    offReceiveNotification(callback) {
        this.off('ReceiveNotification', callback)
    }

    _eventCallbacks = {}

    on(eventName, callback) {
        const lowerName = eventName.toLowerCase()
        if (!this._eventCallbacks[lowerName]) this._eventCallbacks[lowerName] = []
        // Prevent duplicate registration
        if (!this._eventCallbacks[lowerName].includes(callback)) {
            this._eventCallbacks[lowerName].push(callback)
        }
    }

    off(eventName, callback) {
        const lowerName = eventName.toLowerCase()
        if (!this._eventCallbacks[lowerName]) return;
        this._eventCallbacks[lowerName] = this._eventCallbacks[lowerName].filter(cb => cb !== callback)
    }

    // Wrap handleIncoming to use the new event system
    _triggerEvent(eventName, data) {
        const lowerName = eventName.toLowerCase()

        // Track unique dispatch to prevent double-triggering for title/lower variants
        if (this._eventCallbacks[lowerName]) {
            // We use a copy to avoid issues if a callback modifies the list (e.g., unsubscribes)
            const list = [...this._eventCallbacks[lowerName]]
            list.forEach(cb => {
                try {
                    cb(data)
                } catch (e) {
                    console.error(`[SignalR] Error in callback for ${eventName}:`, e)
                }
            })
        }

        // Legacy support (always lowercase dispatch for internal logic)
        if (['receivemessage', 'newmessage'].includes(lowerName)) {
            this.callbacks.forEach(cb => cb(data))
        }
    }
}

export default new SignalRService()
