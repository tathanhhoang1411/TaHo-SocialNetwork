import client from './client'

export const toggleLike = async (reviewId) => {
    const response = await client.post('/Like/ToggleLike', {
        reviewId: reviewId
    })
    return response.data
}
