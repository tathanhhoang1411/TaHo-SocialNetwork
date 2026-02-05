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

const onRefreshed = (token, error = null) => {
    refreshSubscribers.map(cb => cb(token, error))
    refreshSubscribers = []
}

const subscribeTokenRefresh = (cb) => {
    refreshSubscribers.push(cb)
}

const performSilentLogin = async () => {
    const credsBase64 = localStorage.getItem('encryptedCredentials')
    if (!credsBase64) {
        throw new Error('No credentials for silent login')
    }

    try {
        const credentials = JSON.parse(atob(credsBase64))

        // Google accounts don't have a password in local storage, so we can't do regular silent login
        // Google accounts don't have a password in local storage, so we can't do regular silent login
        if (credentials.method === 'google') {
            throw new Error('Google session requires re-authentication')
        }

        // Use a clean axios instance to avoid interceptor loops
        const apiUrl = import.meta.env.VITE_API_URL || '/api'
        const res = await axios.post(`${apiUrl}/User/Login`, credentials)

        const responseData = res.data?.data || res.data
        const token = responseData?.token || responseData?.accessToken

        if (token) {
            localStorage.setItem('token', token)
            return token
        }
        throw new Error('Silent login response did not contain a token')
        throw new Error('Silent login response did not contain a token')
    } catch (e) {
        throw e
    }
}

// Request interceptor
client.interceptors.request.use(async (config) => {
    let token = localStorage.getItem('token')
    const isAuthPage = ['/login', '/signup', '/auth', '/recover'].includes(window.location.pathname)

    console.log('[axios] Request to:', config.url, 'Token exists:', !!token)

    // Active Check: If token exists and is about to expire, try silent login
    // Don't refresh if we are already on an auth page
    if (token && isTokenExpired(token) && !isAuthPage) {
        console.log('[axios] Token is expired, attempting silent login...')
        if (!isRefreshing) {
            isRefreshing = true
            try {
                token = await performSilentLogin()
                isRefreshing = false
                onRefreshed(token)
                console.log('[axios] Silent login successful, new token obtained')
            } catch (err) {
                isRefreshing = false
                onRefreshed(null, err)
                console.error('[axios] Silent login failed:', err)
                // Only clear and redirect if it's a definitive auth failure (400, 401, 403)
                const isAuthError = err.response && [400, 401, 403].includes(err.response.status)
                if (isAuthError) {
                    localStorage.removeItem('token')
                    window.location.href = '/login'
                } else {
                    console.error('SilentLogin: Network or Server error, keeping existing token for fallback')
                }
            }
        } else {
            // Wait for refresh to finish
            return new Promise((resolve, reject) => {
                subscribeTokenRefresh((newToken, error) => {
                    if (error) {
                        return reject(error)
                    }
                    config.headers.Authorization = `Bearer ${newToken}`
                    resolve(config)
                })
            })
        }
    }

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
        console.log('[axios] Token attached to request')
    } else {
        console.warn('[axios] No token to attach')
    }
    return config
}, error => Promise.reject(error))

// Response interceptor (Passive Fallback for 401s)
client.interceptors.response.use(
    response => response,
    async (error) => {
        const originalRequest = error.config
        const isAuthPage = ['/login', '/signup', '/auth', '/recover'].includes(window.location.pathname)

        if (error.response && error.response.status === 401 && !originalRequest._retry && !isAuthPage) {
            originalRequest._retry = true

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    subscribeTokenRefresh((token, error) => {
                        if (error) {
                            return reject(error)
                        }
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
                onRefreshed(null, loginErr)
                const isAuthError = loginErr.response && [400, 401, 403].includes(loginErr.response.status)
                if (isAuthError) {
                    localStorage.removeItem('token')
                    window.location.href = '/login'
                }
                return Promise.reject(loginErr)
            }
        }
        return Promise.reject(error)
    }
)

export default client
