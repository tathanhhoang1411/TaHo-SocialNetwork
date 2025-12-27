import client from './client'

export const getFriendList = async (skip = 0, take = 100, status = 2) => {
    const response = await client.get(`/Friend/ListSendFriend`, {
        params: { skip, take, status }
    })
    return response.data
}
