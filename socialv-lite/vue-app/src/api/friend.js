import client from './client'

export const getFriendList = async (skip = 0, take = 100, status = 2) => {
    const response = await client.get(`/Friend/ListSendFriend`, {
        params: { skip, take, status }
    })
    return response.data
}

export const sendFriendRequest = async (id) => {
    // POST /api/Friend/send?receiverId={id}
    const response = await client.post(`/Friend/send`, null, {
        params: { receiverId: id }
    })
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
    // POST /api/Friend/set?receiverId={id}&status={0,1,2}
    const response = await client.post(`/Friend/set`, null, {
        params: { receiverId, status }
    })
    return response.data
}

export const getIncomingFriendList = async (skip = 0, take = 100) => {
    // Thường là ListSearchFriend hoặc ListConfirmFriend để lấy yêu cầu chờ duyệt
    const response = await client.get(`/Friend/ListSearchFriend`, {
        params: { skip, take, status: 1 }
    })
    return response.data
}

export const getSentFriendList = async (skip = 0, take = 100) => {
    // Lấy danh sách lời mời đã gửi (đang chờ xác nhận)
    // ListSendFriend status=1 likely means "Sent & Pending"
    const response = await client.get(`/Friend/ListSendFriend`, {
        params: { skip, take, status: 1 }
    })
    return response.data
}
