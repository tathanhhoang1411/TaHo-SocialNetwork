import client from './client'

export const getConversations = async (skip = 0, take = 10) => {
    // Pass skip/take if backend supports it. If not, it assumes all.
    const response = await client.get('/Chat/conversations', {
        params: { skip, take }
    })
    return response.data
}

export const getChatMessages = async (id, skip = 0, take = 10) => {
    const response = await client.get(`/Chat/${id}/messages`, {
        params: { skip, take }
    })
    return response.data
}

export const sendMessage = async (data) => {
    // data: { conversationId, receiverId, content, messageType }
    const response = await client.post('/Chat/send', data)
    return response.data
}

// Generic upload function for both Image (1) and Voice (3)
export const uploadFile = async (file, conversationId, messageType = 3) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('conversationId', conversationId || 0)
    formData.append('messageType', messageType)

    const response = await client.post('/Chat/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
    return response.data
}

export const updateMessageReadStatus = async (messageId, isRead = true) => {
    const response = await client.put(`/Chat/message/${messageId}/read-status`, {
        isRead: isRead
    })
    return response.data
}

export const createGroupChat = async (data) => {
    // data: { title, memberIds }
    const response = await client.post('/Chat/group', data)
    return response.data
}

// Remove a member from group chat
export const removeMemberFromGroup = async (groupChatId, userId) => {
    const response = await client.delete(`/Chat/group/${groupChatId}/member/${userId}`)
    return response.data
}

// Add a member to group chat
export const addMemberToGroup = async (groupChatId, userId) => {
    // Curl shows raw body: --data '{{userID}}'
    const response = await client.post(`/Chat/group/${groupChatId}/add-member`, userId, {
        headers: {
            'Content-Type': 'application/json'
        }
    })
    return response.data
}

// Rename a group chat
export const renameGroup = async (groupChatId, newName) => {
    const response = await client.patch(`/Chat/group/${groupChatId}/rename`, JSON.stringify(newName))
    return response.data
}

// Leave group chat
export const leaveGroup = async (groupChatId) => {
    const response = await client.delete(`/Chat/group/${groupChatId}/leave`)
    return response.data
}
