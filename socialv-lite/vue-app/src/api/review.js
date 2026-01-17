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
