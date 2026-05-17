import client from './client'

export const getFeedStories = () => {
    return client.get('/Story/feed').then(res => res.data)
}

export const createStory = (formData) => {
    return client.post('/Story', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data)
}

export const markAsViewed = (id) => {
    return client.post(`/Story/${id}/view`).then(res => res.data)
}

export const getStoryViewers = (id) => {
    return client.get(`/Story/${id}/viewers`).then(res => res.data)
}

export const deleteStory = (id) => {
    return client.delete(`/Story/${id}`).then(res => res.data)
}

export const getArchivedStories = () => {
    return client.get('/Story/archive').then(res => res.data)
}

export const repostStory = (id) => {
    return client.post(`/Story/${id}/repost`).then(res => res.data)
}
