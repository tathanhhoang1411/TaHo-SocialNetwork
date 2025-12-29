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
            .withUrl('https://hoangapi.tryasp.net/chatHub', {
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
            const message = args.length === 1 ? args[0] : { _rawArgs: args, ...args[0] }
            this.lastMessage = message
            this.callbacks.forEach(cb => {
                try { cb(message) } catch (e) { console.error('[SignalR] CB Error:', e) }
            })
        }

        const names = [
            'ReceiveMessage', 'receiveMessage', 'NewMessage', 'newMessage',
            'MessageReceived', 'messageReceived', 'ChatUpdate', 'chatUpdate',
            'Receive', 'receive', 'Message', 'message', 'Send', 'send'
        ]
        names.forEach(name => this.connection.on(name, (...args) => handleIncoming(name, ...args)))

        try {
            let identity = 'unknown'
            try {
                const base64Url = token.split('.')[1]
                const decoded = JSON.parse(atob(base64Url.replace(/-/g, '+').replace(/_/g, '/')))
                identity = decoded.nameid || decoded.UserID || decoded.id || decoded.sub || 'unknown'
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

    onReceiveMessage(callback) { this.callbacks.push(callback) }
    offReceiveMessage(callback) { this.callbacks = this.callbacks.filter(cb => cb !== callback) }
}

export default new SignalRService()
