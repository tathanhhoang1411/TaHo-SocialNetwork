import client from './client'

export const getAllListReview = async (skip = 0, take = 10) => {
    // requestData=R seems to be a hardcoded requirement from the user
    const response = await client.get(`/Review/GetAllListReview`, {
        params: {
            skip,
            take,
            requestData: ''
        }
    })
    return response.data
}

export const getListReview = async (userId, skip = 0, take = 5) => {
    const response = await client.get(`/Review/GetListReview`, {
        params: { userId, skip, take }
    })
    return response.data
}


export const createAReview = async (data) => {
    const response = await client.post('/Review/CreateAReview', data)
    return response.data
}

export const createAProductReview = async (formData) => {
    const response = await client.post('/Product/CreateAProductReview', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
    return response.data
}

export const deleteReview = async (reviewId) => {
    console.log('API: deleteReview called with ID:', reviewId)
    // Switching to query params as seen in Friend/DeleteFriend pattern
    // despite the curl showing --data, since body is failing with 500.
    const response = await client.post(`/Review/DeleteAReview`, null, {
        params: { reviewID: reviewId }
    })
    return response.data
}
