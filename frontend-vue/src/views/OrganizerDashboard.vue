<script setup>
import {nextTick, onMounted, ref, watch} from 'vue'
import {useRoute} from 'vue-router'
import api from '@/services/api'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {
  animateEntrance,
  gsap,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  prefersReducedMotion,
  revealStaggered,
  useGsapContext,
} from '@/composables/useMotion'

const route = useRoute()
const rootRef = ref(null)
const applications = ref([])
const events = ref([])
const categories = ref([])
const stats = ref({totalEvents: 0, totalApplications: 0, approvedVendors: 0, totalRevenue: 0})
const loading = ref(true)
const isSubmitting = ref(false)
const uploadingBanner = ref(false)
const showCreate = ref(route.query.create === 'true')
const bannerFile = ref(null)
const provinces = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape']
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const emptyForm = () => ({title: '', categoryId: '', status: 'OPEN', description: '', date: '', endDate: '', startTime: '', endTime: '', expectedVisitors: '', location: '', city: '', province: '', stallFee: 0, totalStalls: 1, requirements: '', bannerImageUrl: ''})
const form = ref(emptyForm())

const {run: runKpiMotion} = useGsapContext(rootRef)
const {run: runRowsMotion} = useGsapContext(rootRef)

const onFormEnter = (el, done) => {
  if (prefersReducedMotion()) return done()
  gsap.fromTo(el, {opacity: 0, y: -12}, {opacity: 1, y: 0, duration: MOTION_DURATION.route, ease: MOTION_EASE.out, clearProps: 'transform', onComplete: done})
}

const onFormLeave = (el, done) => {
  if (prefersReducedMotion()) return done()
  gsap.to(el, {opacity: 0, y: -8, duration: MOTION_DURATION.fast, ease: MOTION_EASE.in, onComplete: done})
}

const loadDashboard = async () => {
  try {
    const [statsResponse, applicationsResponse, eventsResponse, categoriesResponse] = await Promise.all([
      api.get('/events/organizer/dashboard-stats'),
      api.get('/applications/organizer'),
      api.get('/events/organizer/my-events'),
      api.get('/categories'),
    ])
    stats.value = statsResponse.data
    applications.value = applicationsResponse.data
    events.value = eventsResponse.data
    categories.value = categoriesResponse.data
  } catch {
    ElMessage.error('Unable to load organiser dashboard.')
  } finally {
    loading.value = false
  }
}

watch([loading, applications], async ([isLoading, list]) => {
  if (isLoading || !list.length) return
  await nextTick()
  runRowsMotion(() => revealStaggered('[data-table-row]', {y: 12, duration: 0.32, stagger: MOTION_STAGGER.rows}))
})

const updateStatus = async (application, status) => {
  try {
    await api.patch(`/applications/${application.id}/status`, {status})
    await loadDashboard()
    ElMessage.success(`Application ${status.toLowerCase()}.`)
  } catch {
    // API interceptor displays the server error.
  }
}

const uploadBanner = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
    ElMessage.warning('Choose an image no larger than 5 MB.')
    event.target.value = ''
    return
  }
  uploadingBanner.value = true
  const body = new FormData()
  body.append('file', file)
  try {
    const {data} = await api.post('/events/upload-image', body, {headers: {'Content-Type': 'multipart/form-data'}})
    form.value.bannerImageUrl = data.bannerImageUrl || data.imageUrl || data.url
    bannerFile.value = file
    ElMessage.success('Event banner uploaded.')
  } catch {
    // API interceptor displays the server error.
  } finally {
    uploadingBanner.value = false
  }
}

const createEvent = async () => {
  if (uploadingBanner.value) return ElMessage.warning('Wait for the banner upload to finish.')
  if ((form.value.startTime && !form.value.endTime) || (!form.value.startTime && form.value.endTime)) {
    return ElMessage.warning('Choose both trading times or leave both blank.')
  }
  if (form.value.endDate && form.value.endDate < form.value.date) {
    return ElMessage.warning('The end date must be on or after the start date.')
  }
  if (form.value.description.trim().length < 20) {
    return ElMessage.warning('Add at least 20 characters to the event description.')
  }
  isSubmitting.value = true
  try {
    await api.post('/events', {
      ...form.value,
      categoryId: form.value.categoryId ? Number(form.value.categoryId) : null,
      stallFee: Number(form.value.stallFee),
      totalStalls: Number(form.value.totalStalls),
      time: form.value.startTime && form.value.endTime ? `${form.value.startTime} – ${form.value.endTime}` : null,
    })
    form.value = emptyForm()
    bannerFile.value = null
    showCreate.value = false
    await loadDashboard()
    ElMessage.success('Event created.')
  } catch {
    // API interceptor displays the server error.
  } finally {
    isSubmitting.value = false
  }
}

const cancelEvent = async (event) => {
  try {
    await ElMessageBox.confirm(`Cancel “${event.title}”? Vendors will no longer be able to apply.`, 'Cancel event', {type: 'warning'})
    await api.delete(`/events/${event.id}`)
    await loadDashboard()
    ElMessage.success('Event cancelled.')
  } catch {
    // Dismissed confirmation or API error.
  }
}

onMounted(() => {
  runKpiMotion(() => animateEntrance('[data-kpi-card]'))
  loadDashboard()
})
</script>

<template>
  <div ref="rootRef" class="container mx-auto px-4 py-10">
    <div class="mb-8 flex items-center justify-between gap-4">
      <div><h1 class="text-3xl font-extrabold text-navy">Organiser Portal</h1><p class="text-sm text-slate-500">Manage events and vendor applications.</p></div>
      <el-button type="primary" class="!rounded-xl" @click="showCreate = !showCreate">{{ showCreate ? 'Close form' : 'Create event' }}</el-button>
    </div>
    <Transition :css="false" @enter="onFormEnter" @leave="onFormLeave">
      <form v-if="showCreate" class="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2" @submit.prevent="createEvent">
        <h2 class="text-xl font-bold text-navy md:col-span-2">Event details</h2>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Event title<input v-model.trim="form.title" required maxlength="120" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Category<select v-model="form.categoryId" class="w-full rounded-xl border px-4 py-3"><option value="">No category</option><option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600 md:col-span-2">Description<textarea v-model.trim="form.description" required minlength="20" maxlength="2000" rows="4" class="w-full rounded-xl border px-4 py-3"></textarea><span class="block text-xs font-normal text-slate-400">At least 20 characters.</span></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Start date<input v-model="form.date" required type="date" :min="today" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">End date<input v-model="form.endDate" type="date" :min="form.date || today" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Trading starts<input v-model="form.startTime" type="time" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Trading ends<input v-model="form.endTime" type="time" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Expected visitors<input v-model.trim="form.expectedVisitors" maxlength="40" placeholder="e.g. 3,000+" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Publishing status<select v-model="form.status" class="w-full rounded-xl border px-4 py-3"><option value="DRAFT">Save as draft</option><option value="OPEN">Publish and accept applications</option></select></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600 md:col-span-2">Venue / address<input v-model.trim="form.location" required maxlength="160" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">City<input v-model.trim="form.city" required maxlength="80" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Province<select v-model="form.province" required class="w-full rounded-xl border px-4 py-3"><option value="">Choose a province</option><option v-for="province in provinces" :key="province" :value="province">{{ province }}</option></select></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Stall fee (R)<input v-model.number="form.stallFee" required type="number" min="0" step="0.01" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600">Total stalls<input v-model.number="form.totalStalls" required type="number" min="1" step="1" class="w-full rounded-xl border px-4 py-3"></label>
        <label class="space-y-1 text-sm font-semibold text-slate-600 md:col-span-2">Trading requirements<textarea v-model.trim="form.requirements" maxlength="2000" rows="3" class="w-full rounded-xl border px-4 py-3"></textarea></label>
        <div class="space-y-2 md:col-span-2"><label class="block text-sm font-semibold text-slate-600">Event banner (image up to 5 MB)</label><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="block w-full text-sm text-slate-500" @change="uploadBanner"><input v-model.trim="form.bannerImageUrl" type="url" placeholder="Or paste an image URL" class="w-full rounded-xl border px-4 py-3"><img v-if="form.bannerImageUrl" :src="form.bannerImageUrl" alt="Event banner preview" class="mt-2 max-h-48 rounded-xl object-cover"></div>
        <div class="flex gap-3 md:col-span-2"><el-button native-type="submit" type="primary" :loading="isSubmitting || uploadingBanner" class="!rounded-xl">Save event</el-button><el-button class="!rounded-xl" @click="showCreate = false">Cancel</el-button></div>
      </form>
    </Transition>
    <div class="mb-10 grid gap-6 sm:grid-cols-3">
      <div data-kpi-card class="rounded-2xl border bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Events</span><strong class="mt-1 block text-3xl text-navy">{{ stats.totalEvents }}</strong></div>
      <div data-kpi-card class="rounded-2xl border bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Applications</span><strong class="mt-1 block text-3xl text-navy">{{ stats.totalApplications }}</strong></div>
      <div data-kpi-card class="rounded-2xl border bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Approved vendors</span><strong class="mt-1 block text-3xl text-success">{{ stats.approvedVendors }}</strong></div>
    </div>
    <section class="mb-10">
      <h2 class="mb-4 text-xl font-bold text-navy">Your events</h2>
      <div v-if="loading" class="rounded-2xl border bg-white p-8 text-center text-slate-500">Loading events...</div>
      <div v-else-if="!events.length" class="rounded-2xl border bg-white p-8 text-center text-slate-500">You have not created any events yet.</div>
      <div v-else class="overflow-x-auto rounded-2xl border bg-white">
        <table class="w-full text-left text-sm text-slate-600"><thead class="bg-slate-50 text-xs uppercase text-slate-400"><tr><th class="p-4">Event</th><th class="p-4">Date</th><th class="p-4">Stalls</th><th class="p-4">Status</th><th class="p-4 text-right">Actions</th></tr></thead>
          <tbody class="divide-y"><tr v-for="event in events" :key="event.id" data-table-row><td class="p-4 font-bold text-navy">{{ event.title }}</td><td class="p-4">{{ event.date }}</td><td class="p-4">{{ event.availableStalls ?? 0 }} / {{ event.totalStalls }}</td><td class="p-4"><StatusBadge :status="event.status" /></td><td class="p-4 text-right"><button v-if="!['CANCELLED', 'COMPLETED'].includes(event.status)" class="font-bold text-danger hover:underline" @click="cancelEvent(event)">Cancel</button></td></tr></tbody>
        </table>
      </div>
    </section>
    <section>
      <h2 class="mb-4 text-xl font-bold text-navy">Vendor applications</h2>
      <div class="overflow-hidden rounded-2xl border bg-white">
        <div v-if="loading" class="p-12 text-center text-slate-500">Loading applications...</div>
        <div v-else-if="!applications.length" class="p-12 text-center text-slate-500">No applications received yet.</div>
        <div v-else class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs uppercase text-slate-400"><tr><th class="p-4">Vendor</th><th class="p-4">Event</th><th class="p-4">Status</th><th class="p-4 text-right">Actions</th></tr></thead>
          <tbody class="divide-y"><tr v-for="application in applications" :key="application.id" data-table-row>
            <td class="p-4 font-bold text-navy">{{ application.businessName || application.vendorName }}</td><td class="p-4">{{ application.eventTitle }}</td><td class="p-4"><StatusBadge :status="application.status" /></td>
            <td class="p-4 text-right"><button v-if="application.status === 'PENDING'" class="mr-3 font-bold text-success hover:underline" @click="updateStatus(application, 'APPROVED')">Approve</button><button v-if="application.status === 'PENDING'" class="font-bold text-danger hover:underline" @click="updateStatus(application, 'REJECTED')">Reject</button></td>
          </tr></tbody>
        </table></div>
      </div>
    </section>
  </div>
</template>
