import client from './client'

export const login = async (credentials) => {
    // credentials: { username, password, email }
    const response = await client.post('/User/Login', credentials)
    return response.data
}

export const changePassword = async (data) => {
    // data: { username, email, newPassword, oldPass }
    const response = await client.post('/User/UpdPasswordUser', data)
    return response.data
}

export const register = async (data) => {
    // data: FormData object or plain object
    // If FormData, let browser set Content-Type with boundary
    const config = {}
    if (data instanceof FormData) {
        config.headers = { 'Content-Type': 'multipart/form-data' }
    }
    const response = await client.post('/User/RegisterUser', data, config)
    return response.data
}

export const getUserProfile = async (id) => {
    const response = await client.get(`/User/SearchUser?id=${id}`)
    return response.data
}

export const updateUserProfile = async (data) => {
    // data: { UserID, FirstName, LastName, ... }
    const response = await client.post('/User/UpdInfoUser', data)
    return response.data
}

export const uploadAvatar = async (formData) => {
    // formData: key 'Avatar' (file), key 'requestEmail' (string)
    const config = {
        headers: { 'Content-Type': 'multipart/form-data' }
    }
    const response = await client.post('/User/UploadAvatar', formData, config)
    return response.data
}

export const getStrangers = async (skip = 0, take = 10) => {
    const response = await client.get('/User/GetStrangers', {
        params: { skip, take }
    })
    return response.data
}

export const confirmEmail = async (data) => {
    // data: { email, code }
    const response = await client.post('/User/ConfirmEmail', data)
    return response.data
}

export const resendVerificationCode = async (email) => {
    // Send email as a raw JSON string
    const response = await client.post('/User/ResendVerificationCode', JSON.stringify(email), {
        headers: { 'Content-Type': 'application/json' }
    })
    return response.data
}

export const forgotPassword = async (data) => {
    // data: { email }
    const response = await client.post('/User/ForgotPassword', data)
    return response.data
}

export const googleLogin = async (idToken) => {
    // idToken: string returned by Google
    const response = await client.post('/User/GoogleLogin', { idToken })
    return response.data
}
export const getBulkProfiles = async (ids) => {
    const response = await client.post('/User/GetBulkProfiles', ids)
    return response.data
}
