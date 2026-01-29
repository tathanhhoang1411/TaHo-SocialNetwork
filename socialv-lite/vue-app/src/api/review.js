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

export const getReviewById = async (id) => {
    const response = await client.get(`/Review/GetReviewById/${id}`)
    return response.data
}


export const shareReview = async (data) => {
    const response = await client.post('/Review/Share', data)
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
    // Sending numeric value and multiple casing variants to ensure backend compatibility.
    // The user's curl showed 'reviewID', but the object itself has 'ReviewId'.
    const idNum = Number(reviewId)
    const response = await client.post(`/Review/DeleteAReview`, {
        reviewID: idNum,
        reviewId: idNum,
        ReviewID: idNum,
        ReviewId: idNum
    })
    return response.data
}
