import client from './client'

export const globalSearch = async (keyword, userSkip = 0, userTake = 10, reviewSkip = 0, reviewTake = 10) => {
    return client.get(`/Search/GlobalSearch`, {
        params: {
            keyword,
            userSkip,
            userTake,
            reviewSkip,
            reviewTake
        }
    })
}
