import client from './client'

export const getFriendList = async (skip = 0, take = 100, status = 2) => {
    const response = await client.get(`/Friend/ListSendFriend`, {
        params: { skip, take, status }
    })
    return response.data
}

export const sendFriendRequest = async (id) => {
    const response = await client.post(`/Friend/SendFriend?id=${id}`)
    return response.data
}

export const confirmFriendRequest = async (id) => {
    const response = await client.post(`/Friend/ConfirmFriend?id=${id}`)
    return response.data
}

export const deleteFriend = async (id) => {
    const response = await client.post(`/Friend/DeleteFriend?id=${id}`)
    return response.data
}

export const setFriendStatus = async (receiverId, status) => {
    const response = await client.get(`/Friend/set`, {
        params: { receiverId, status }
    })
    return response.data
}
