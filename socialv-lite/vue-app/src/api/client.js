import axios from 'axios'

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Helper to decode JWT and check expiry
const isTokenExpired = (token) => {
    if (!token) return true
    try {
        const base64Url = token.split('.')[1]
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
        const payload = JSON.parse(atob(base64))
        // exp is in seconds, Date.now() in ms. Check if it expires in less than 60 seconds
        return (payload.exp * 1000) < (Date.now() + 60000)
    } catch (e) {
        return true
    }
}

let isRefreshing = false
let refreshSubscribers = []

const onRefreshed = (token) => {
    refreshSubscribers.map(cb => cb(token))
    refreshSubscribers = []
}

const subscribeTokenRefresh = (cb) => {
    refreshSubscribers.push(cb)
}

const performSilentLogin = async () => {
    const credsBase64 = localStorage.getItem('encryptedCredentials')
    if (!credsBase64) throw new Error('No credentials for silent login')

    const credentials = JSON.parse(atob(credsBase64))
    // Use a clean axios instance to avoid interceptor loops
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/User/Login`, credentials)
    const token = res.data?.data?.token || res.data?.token
    if (token) {
        localStorage.setItem('token', token)
        return token
    }
    throw new Error('Silent login failed to get token')
}

// Request interceptor
client.interceptors.request.use(async (config) => {
    let token = localStorage.getItem('token')

    // Active Check: If token exists and is about to expire, try silent login
    if (token && isTokenExpired(token)) {
        if (!isRefreshing) {
            isRefreshing = true
            try {
                token = await performSilentLogin()
                isRefreshing = false
                onRefreshed(token)
            } catch (err) {
                isRefreshing = false
                localStorage.removeItem('token')
                // If on an auth page, don't redirect to login again to avoid loops
                if (!['/login', '/signup'].includes(window.location.pathname)) {
                    window.location.href = '/login'
                }
            }
        } else {
            // Wait for refresh to finish
            return new Promise((resolve) => {
                subscribeTokenRefresh((newToken) => {
                    config.headers.Authorization = `Bearer ${newToken}`
                    resolve(config)
                })
            })
        }
    }

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
}, error => Promise.reject(error))

// Response interceptor (Passive Fallback for 401s)
client.interceptors.response.use(
    response => response,
    async (error) => {
        const originalRequest = error.config

        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true

            if (isRefreshing) {
                return new Promise((resolve) => {
                    subscribeTokenRefresh((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`
                        resolve(client(originalRequest))
                    })
                })
            }

            isRefreshing = true
            try {
                const token = await performSilentLogin()
                isRefreshing = false
                onRefreshed(token)
                originalRequest.headers.Authorization = `Bearer ${token}`
                return client(originalRequest)
            } catch (loginErr) {
                isRefreshing = false
                localStorage.removeItem('token')
                if (!['/login', '/signup'].includes(window.location.pathname)) {
                    window.location.href = '/login'
                }
                return Promise.reject(loginErr)
            }
        }
        return Promise.reject(error)
    }
)

export default client
