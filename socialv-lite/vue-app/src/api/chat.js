import client from './client'

export const getConversations = async () => {
    const response = await client.get('/Chat/conversations')
    return response.data
}

export const getChatMessages = async (id, skip = 0, take = 20) => {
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

export const uploadImage = async (file, conversationId) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('conversationId', conversationId)
    const response = await client.post('/Chat/upload-image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
    return response.data
}
