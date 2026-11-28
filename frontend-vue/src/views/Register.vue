<script setup>
import {ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import SmoothInput from '@/components/ui/SmoothInput.vue'
import api from '@/services/api'
import {ElMessage} from 'element-plus'

const router = useRouter()
const route = useRoute()
const role = ref(route.query.role === 'ORGANIZER' ? 'ORGANIZER' : 'VENDOR')
const name = ref('')
const businessName = ref('')
const email = ref('')
const password = ref('')
const isLoading = ref(false)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const MOTION_VARIANTS = {
  initial: prefersReducedMotion ? {opacity: 1, y: 0} : {opacity: 0, y: 20},
  enter: {opacity: 1, y: 0, transition: {duration: prefersReducedMotion ? 0 : 300}}
}

const handleRegister = async () => {
  isLoading.value = true
  try {
    await api.post('/auth/register', {
      fullName: name.value,
      email: email.value,
      password: password.value,
      role: role.value,
      businessName: businessName.value || undefined
    })
    ElMessage.success('Account created! Please sign in.')
    router.push('/login')
  } catch (err) {
    // Error handled by global interceptor
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-50">
    <div
        v-motion
        :initial="MOTION_VARIANTS.initial"
        :enter="MOTION_VARIANTS.enter"
        class="w-full max-w-lg bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-xl"
    >
      <div class="text-center mb-8">
        <h1 class="text-3xl font-extrabold text-navy tracking-tight mb-2">Create an Account</h1>
        <p class="text-sm text-slate-500">Join South Africa's leading market vendor network</p>
      </div>

      <!-- Segmented Role Selector -->
      <div class="grid grid-cols-2 p-1.5 bg-slate-100 rounded-2xl mb-6">
        <button
            type="button"
            @click="role = 'VENDOR'"
            class="py-2.5 rounded-xl font-bold text-sm transition-colors"
            :class="role === 'VENDOR' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-navy'"
        >
          <i class="fa-solid fa-store mr-2"></i> Vendor
        </button>
        <button
            type="button"
            @click="role = 'ORGANIZER'"
            class="py-2.5 rounded-xl font-bold text-sm transition-colors"
            :class="role === 'ORGANIZER' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-navy'"
        >
          <i class="fa-solid fa-calendar-plus mr-2"></i> Organiser
        </button>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Full Name / Business
            Name</label>
          <SmoothInput v-model="name" placeholder="e.g. Cape Artisan Bakery"/>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Business / Organisation Name</label>
          <SmoothInput v-model="businessName" placeholder="Optional"/>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Email Address</label>
          <SmoothInput v-model="email" type="email" placeholder="contact@domain.co.za"/>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Password</label>
          <SmoothInput v-model="password" type="password" placeholder="Create a strong password"/>
        </div>

        <el-button
            type="primary"
            native-type="submit"
            :loading="isLoading"
            class="!w-full !h-12 !bg-primary !border-none !rounded-xl !font-bold !text-base shadow-lg shadow-primary/20 hover:!bg-primary-hover !mt-6"
        >
          Register Account
        </el-button>
      </form>
    </div>
  </div>
</template>
