import axios from 'axios'

const client = axios.create({
    baseURL: 'https://hoangapi.tryasp.net/api',
    headers: {
        'Content-Type': 'application/json'
    }
})

// Add interceptors for token handling
client.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

client.interceptors.response.use(
    response => response,
    error => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token')
            if (window.location.pathname !== '/login') {
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)

export default client
