import {createRouter, createWebHistory} from 'vue-router'

import {token, user} from '@/stores/auth'

const routes = [
    {path: '/', name: 'Home', component: () => import('@/views/Home.vue')},
    {path: '/browse', name: 'Browse', component: () => import('@/views/Browse.vue')},
    {path: '/event/:id', name: 'EventDetails', component: () => import('@/views/EventDetails.vue'), props: true},
    {path: '/pricing', name: 'Pricing', component: () => import('@/views/Pricing.vue')},
    {path: '/about', name: 'About', component: () => import('@/views/About.vue')},
    {path: '/login', name: 'Login', component: () => import('@/views/Login.vue')},
    {path: '/register', name: 'Register', component: () => import('@/views/Register.vue')},
    {path: '/payment-status', name: 'PaymentStatus', component: () => import('@/views/PaymentStatus.vue')},

    // Protected Routes
    {
        path: '/vendor-dashboard',
        name: 'VendorDashboard',
        component: () => import('@/views/VendorDashboard.vue'),
        meta: {requiresAuth: true, role: 'VENDOR'}
    },
    {
        path: '/organizer-dashboard',
        name: 'OrganizerDashboard',
        component: () => import('@/views/OrganizerDashboard.vue'),
        meta: {requiresAuth: true, role: 'ORGANIZER'}
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) return savedPosition
        return {top: 0}
    }
})

// Global Route Guard for Authentication
router.beforeEach((to) => {
    if (to.meta.requiresAuth && !token.value) {
        return {name: 'Login', query: {redirect: to.fullPath}}
    }
    if (to.meta.requiresAuth && to.meta.role && user.value?.role !== to.meta.role && user.value?.role !== 'ADMIN') {
        return {name: 'Home'}
    } else {
        return true
    }
})

export default router
