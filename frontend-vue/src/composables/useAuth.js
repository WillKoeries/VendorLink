import {computed} from 'vue'
import api from '@/services/api'
import {ElMessage} from 'element-plus'
import {clearAuth, isAuthenticated, token, user} from '@/stores/auth'

export function useAuth() {
    const isVendor = computed(() => user.value?.role === 'VENDOR')
    const isOrganizer = computed(() => user.value?.role === 'ORGANIZER')

    const login = async (credentials) => {
        try {
            const response = await api.post('/auth/login', credentials)
            const data = response.data

            token.value = data.token
            user.value = data.user

            localStorage.setItem('vendorlink_token', data.token)
            localStorage.setItem('vendorlink_user', JSON.stringify(data.user))

            ElMessage.success('Welcome back!')
            return data.user
        } catch (err) {
            throw err
        }
    }

    const logout = () => {
        clearAuth()
        ElMessage.info('Signed out successfully.')
    }

    return {
        user,
        token,
        isAuthenticated,
        isVendor,
        isOrganizer,
        login,
        logout
    }
}
