import axios from 'axios'
import {ElMessage} from 'element-plus'
import router from '@/router'
import {clearAuth} from '@/stores/auth'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Request Interceptor: Attach JWT Token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('vendorlink_token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
}, (error) => Promise.reject(error))

// Response Interceptor: Global Error Handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            clearAuth()
            ElMessage.warning('Your session has expired. Please log in again.')

            if (router.currentRoute.value.name !== 'Login') {
                router.push({
                    name: 'Login',
                    query: {redirect: router.currentRoute.value.fullPath}
                })
            }
            return Promise.reject(error)
        }

        const message = error.response?.data?.message || 'An unexpected error occurred.'
        ElMessage.error(message)
        return Promise.reject(error)
    }
)

export default api
