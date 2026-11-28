<script setup>
import {ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {useAuth} from '@/composables/useAuth'
import SmoothInput from '@/components/ui/SmoothInput.vue'

const router = useRouter()
const route = useRoute()
const {login} = useAuth()

const email = ref('')
const password = ref('')
const isLoading = ref(false)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const MOTION_VARIANTS = {
  initial: prefersReducedMotion ? {opacity: 1, y: 0} : {opacity: 0, y: 20},
  enter: {opacity: 1, y: 0, transition: {duration: prefersReducedMotion ? 0 : 500}}
}

const handleSubmit = async () => {
  if (!email.value || !password.value) return
  isLoading.value = true
  try {
    const user = await login({email: email.value, password: password.value})
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') && !route.query.redirect.startsWith('//')
      ? route.query.redirect
      : user.role === 'VENDOR' ? '/vendor-dashboard' : '/organizer-dashboard'
    await router.push(redirect)
  } catch (err) {
    // Error feedback handled by Axios interceptor
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
    <div
        v-motion
        :initial="MOTION_VARIANTS.initial"
        :enter="MOTION_VARIANTS.enter"
        class="w-full max-w-md bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-xl shadow-slate-200/50"
    >
      <div class="text-center mb-8">
        <h1 class="text-3xl font-extrabold text-navy tracking-tight mb-2">Welcome Back</h1>
        <p class="text-sm text-slate-500">Sign in to manage your stall applications & events</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-5">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Email Address</label>
          <SmoothInput v-model="email" type="email" placeholder="vendor@example.com"/>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Password</label>
          <SmoothInput v-model="password" type="password" placeholder="••••••••"/>
        </div>

        <el-button
            type="primary"
            native-type="submit"
            :loading="isLoading"
            class="!w-full !h-12 !bg-primary !border-none !rounded-xl !font-bold !text-base shadow-lg shadow-primary/20 hover:!bg-primary-hover !mt-4"
        >
          Sign In
        </el-button>
      </form>

      <div class="mt-8 pt-6 border-t border-slate-100 text-center text-sm text-slate-500">
        Don't have an account?
        <router-link to="/register" class="font-bold text-primary hover:underline">Create one</router-link>
      </div>
    </div>
  </div>
</template>
