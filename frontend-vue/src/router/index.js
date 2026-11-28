import {createRouter, createWebHistory} from 'vue-router'

import Home from '@/views/Home.vue'
import Browse from '@/views/Browse.vue'
import EventDetails from '@/views/EventDetails.vue'
import Pricing from '@/views/Pricing.vue'
import About from '@/views/About.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import VendorDashboard from '@/views/VendorDashboard.vue'
import OrganizerDashboard from '@/views/OrganizerDashboard.vue'
import {token, user} from '@/stores/auth'

const routes = [
    {path: '/', name: 'Home', component: Home},
    {path: '/browse', name: 'Browse', component: Browse},
    {path: '/event/:id', name: 'EventDetails', component: EventDetails, props: true},
    {path: '/pricing', name: 'Pricing', component: Pricing},
    {path: '/about', name: 'About', component: About},
    {path: '/login', name: 'Login', component: Login},
    {path: '/register', name: 'Register', component: Register},

    // Protected Routes
    {
        path: '/vendor-dashboard',
        name: 'VendorDashboard',
        component: VendorDashboard,
        meta: {requiresAuth: true, role: 'VENDOR'}
    },
    {
        path: '/organizer-dashboard',
        name: 'OrganizerDashboard',
        component: OrganizerDashboard,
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
    if (to.meta.requiresAuth && to.meta.role && user.value?.role !== to.meta.role) {
        return {name: 'Home'}
    } else {
        return true
    }
})

export default router
