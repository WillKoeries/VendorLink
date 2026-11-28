<script setup>
import {nextTick, ref, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import api from '@/services/api'
import {ElMessage} from 'element-plus'
import {useAuth} from '@/composables/useAuth'
import {animateEntrance, MOTION_STAGGER, useGsapContext} from '@/composables/useMotion'
import fallbackImage from '@/assets/hero.png'

const route = useRoute()
const router = useRouter()
const {isAuthenticated} = useAuth()
const rootRef = ref(null)
const event = ref(null)
const existingApplication = ref(null)
const isLoading = ref(true)
const isSubmitting = ref(false)
const businessName = ref('')
const productsDescription = ref('')
const specialRequirements = ref('')

const {run: runDetailMotion} = useGsapContext(rootRef)

const fetchEventDetails = async (eventId) => {
  if (!eventId) return
  isLoading.value = true
  try {
    const {data} = await api.get(`/events/${eventId}`)
    event.value = data
    existingApplication.value = null
    if (isAuthenticated.value) {
      const application = await api.get(`/applications/event/${eventId}/my`)
      existingApplication.value = application.data
    }
  } catch {
    ElMessage.error('Failed to load event details. It may have been removed.')
    router.push('/browse')
  } finally {
    isLoading.value = false
  }
}

watch(() => route.params.id, fetchEventDetails, {immediate: true})

watch([isLoading, event], async ([loadingVal, eventVal]) => {
  if (loadingVal || !eventVal) return
  await nextTick()
  runDetailMotion(() => {
    animateEntrance(['[data-detail-back]', '[data-detail-main]', '[data-detail-aside]'], {
      stagger: MOTION_STAGGER.hero,
    })
  })
})

const applyForStall = async () => {
  if (!isAuthenticated.value) {
    router.push({name: 'Login', query: {redirect: route.fullPath}})
    return
  }
  if (!businessName.value.trim() || !productsDescription.value.trim()) {
    ElMessage.warning('Business name and products description are required.')
    return
  }
  isSubmitting.value = true
  try {
    await api.post('/applications', {
      eventId: event.value.id,
      businessName: businessName.value,
      productsDescription: productsDescription.value,
      specialRequirements: specialRequirements.value || undefined
    })
    ElMessage.success('Application submitted successfully!')
    router.push('/vendor-dashboard')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div ref="rootRef" class="container mx-auto px-4 py-12">
    <div v-if="isLoading" class="flex min-h-[50vh] items-center justify-center text-slate-400">Loading event details...</div>
    <div v-else-if="event" class="mx-auto max-w-5xl">
      <button data-detail-back class="mb-6 font-bold text-slate-500 hover:text-primary" @click="router.back()">← Back to Events</button>
      <div class="grid gap-8 md:grid-cols-3">
        <div data-detail-main class="space-y-6 md:col-span-2">
          <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
             <img :src="event.bannerImageUrl || fallbackImage" :alt="event.title" class="h-80 w-full object-cover">
            <div class="p-8">
              <span class="rounded-full bg-primary-light px-3 py-1 text-xs font-bold uppercase text-primary">{{ event.categoryName || 'Market' }}</span>
              <h1 class="mt-4 text-4xl font-extrabold text-navy">{{ event.title }}</h1>
              <p class="mt-4 text-lg leading-relaxed text-slate-600">{{ event.description }}</p>
              <h2 class="mt-8 text-xl font-bold text-navy">What to expect</h2>
              <p class="mt-3 text-slate-600">{{ event.requirements || 'Connect with the community and showcase your products.' }}</p>
            </div>
          </div>
        </div>
        <aside data-detail-aside class="sticky top-28 h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="mb-6 text-xl font-bold text-navy">Event overview</h2>
          <dl class="mb-8 space-y-4 text-sm text-slate-600">
            <div><dt class="font-bold text-navy">Date & time</dt><dd>{{ event.date }} · {{ event.time || '09:00 - 17:00' }}</dd></div>
            <div><dt class="font-bold text-navy">Location</dt><dd>{{ event.location }}, {{ event.city }}</dd></div>
            <div><dt class="font-bold text-navy">Stalls remaining</dt><dd>{{ event.availableStalls ?? 0 }}</dd></div>
            <div><dt class="font-bold text-navy">Stall fee</dt><dd>R {{ event.stallFee ?? 0 }}</dd></div>
          </dl>
          <div v-if="existingApplication" class="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            You have already applied. Status: <strong class="text-navy">{{ existingApplication.status }}</strong>
          </div>
          <form v-else class="space-y-3" @submit.prevent="applyForStall">
            <input v-model="businessName" required class="w-full rounded-xl border border-slate-300 px-4 py-3" placeholder="Business name">
            <textarea v-model="productsDescription" required rows="3" class="w-full rounded-xl border border-slate-300 px-4 py-3" placeholder="Products description"></textarea>
            <textarea v-model="specialRequirements" rows="2" class="w-full rounded-xl border border-slate-300 px-4 py-3" placeholder="Special requirements (optional)"></textarea>
            <el-button type="primary" native-type="submit" :loading="isSubmitting" class="!h-12 !w-full !rounded-xl !font-bold">Apply for a Stall</el-button>
          </form>
          <p class="mt-4 text-center text-xs text-slate-400">Payment is only required upon approval.</p>
        </aside>
      </div>
    </div>
  </div>
</template>
