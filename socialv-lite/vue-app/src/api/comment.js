import client from './client'

export const getListCommentByReviewID = async (reviewId, skip = 0, take = 15) => {
    const response = await client.get(`/Comment/GetListCommentByReviewID`, {
        params: {
            skip,
            take,
            requestData: reviewId
        }
    })
    return response.data
}

export const createAComment = async (data) => {
    const response = await client.post('/Comment/CreateAComment', data)
    return response.data
}
