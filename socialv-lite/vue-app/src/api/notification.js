import client from './client'

export const getNotifications = async (skip = 0, take = 10) => {
    const response = await client.get(`/Notification`, {
        params: { skip, take }
    })
    return response.data
}

export const markAsRead = async (id) => {
    const response = await client.post(`/Notification/${id}/read`)
    return response.data
}

export const markAllAsRead = async () => {
    const response = await client.post(`/Notification/read-all`)
    return response.data
}
