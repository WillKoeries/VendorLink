import {computed, ref} from 'vue'

const readStoredUser = () => {
    try {
        return JSON.parse(localStorage.getItem('vendorlink_user') || 'null')
    } catch {
        localStorage.removeItem('vendorlink_user')
        return null
    }
}

export const user = ref(readStoredUser())
export const token = ref(localStorage.getItem('vendorlink_token') || '')
export const isAuthenticated = computed(() => Boolean(token.value))

export const clearAuth = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('vendorlink_token')
    localStorage.removeItem('vendorlink_user')
}
