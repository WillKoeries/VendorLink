<script setup>
import {nextTick, onMounted, ref, watch} from 'vue'
import api from '@/services/api'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import {ElMessage} from 'element-plus'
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

const rootRef = ref(null)
const applications = ref([])
const stats = ref({totalEvents: 0, totalApplications: 0, approvedVendors: 0, totalRevenue: 0})
const loading = ref(true)
const showCreate = ref(false)
const form = ref({title: '', date: '', location: '', city: '', province: '', stallFee: 0, totalStalls: 1, description: '', status: 'OPEN'})

const {run: runKpiMotion} = useGsapContext(rootRef)
const {run: runRowsMotion} = useGsapContext(rootRef)

const onFormEnter = (el, done) => {
  if (prefersReducedMotion()) {
    done()
    return
  }
  gsap.fromTo(
    el,
    {opacity: 0, y: -12},
    {opacity: 1, y: 0, duration: MOTION_DURATION.route, ease: MOTION_EASE.out, clearProps: 'transform', onComplete: done}
  )
}

const onFormLeave = (el, done) => {
  if (prefersReducedMotion()) {
    done()
    return
  }
  gsap.to(el, {opacity: 0, y: -8, duration: MOTION_DURATION.fast, ease: MOTION_EASE.in, onComplete: done})
}

const loadDashboard = async () => {
  try {
    const [statsResponse, applicationsResponse] = await Promise.all([
      api.get('/events/organizer/dashboard-stats'),
      api.get('/applications/organizer')
    ])
    stats.value = statsResponse.data
    applications.value = applicationsResponse.data
  } catch {
    ElMessage.error('Unable to load organiser dashboard.')
  } finally {
    loading.value = false
  }
}

watch([loading, applications], async ([isLoading, list]) => {
  if (isLoading || !list.length) return
  await nextTick()
  runRowsMotion(() => {
    revealStaggered('[data-table-row]', {y: 12, duration: 0.32, stagger: MOTION_STAGGER.rows})
  })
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

const createEvent = async () => {
  try {
    await api.post('/events', {...form.value, stallFee: Number(form.value.stallFee), totalStalls: Number(form.value.totalStalls)})
    showCreate.value = false
    form.value = {title: '', date: '', location: '', city: '', province: '', stallFee: 0, totalStalls: 1, description: '', status: 'OPEN'}
    await loadDashboard()
    ElMessage.success('Event created.')
  } catch {
    // API interceptor displays the server error.
  }
}

onMounted(() => {
  runKpiMotion(() => {
    animateEntrance('[data-kpi-card]')
  })
  loadDashboard()
})
</script>

<template>
  <div ref="rootRef" class="container mx-auto px-4 py-10">
    <div class="mb-8 flex items-center justify-between">
      <div><h1 class="text-3xl font-extrabold text-navy">Organiser Portal</h1><p class="text-sm text-slate-500">Manage events and vendor applications.</p></div>
      <el-button type="primary" class="!rounded-xl" @click="showCreate = !showCreate">Create event</el-button>
    </div>
    <Transition :css="false" @enter="onFormEnter" @leave="onFormLeave">
      <form v-if="showCreate" class="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2" @submit.prevent="createEvent">
        <input v-model="form.title" required class="rounded-xl border px-4 py-3" placeholder="Event title">
        <input v-model="form.date" required type="date" class="rounded-xl border px-4 py-3">
        <input v-model="form.location" required class="rounded-xl border px-4 py-3" placeholder="Location">
        <input v-model="form.city" required class="rounded-xl border px-4 py-3" placeholder="City">
        <input v-model="form.province" class="rounded-xl border px-4 py-3" placeholder="Province">
        <input v-model="form.description" class="rounded-xl border px-4 py-3" placeholder="Description">
        <input v-model="form.stallFee" required type="number" min="0" step="0.01" class="rounded-xl border px-4 py-3" placeholder="Stall fee">
        <input v-model="form.totalStalls" required type="number" min="1" class="rounded-xl border px-4 py-3" placeholder="Total stalls">
        <el-button type="primary" native-type="submit" class="!rounded-xl md:col-span-2">Save event</el-button>
      </form>
    </Transition>
    <div class="mb-10 grid gap-6 sm:grid-cols-3">
      <div data-kpi-card class="rounded-2xl border bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Events</span><strong class="mt-1 block text-3xl text-navy">{{ stats.totalEvents }}</strong></div>
      <div data-kpi-card class="rounded-2xl border bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Applications</span><strong class="mt-1 block text-3xl text-navy">{{ stats.totalApplications }}</strong></div>
      <div data-kpi-card class="rounded-2xl border bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Approved vendors</span><strong class="mt-1 block text-3xl text-success">{{ stats.approvedVendors }}</strong></div>
    </div>
    <div class="overflow-hidden rounded-2xl border bg-white">
      <div v-if="loading" class="p-12 text-center text-slate-500">Loading applications...</div>
      <div v-else-if="!applications.length" class="p-12 text-center text-slate-500">No applications received yet.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs uppercase text-slate-400"><tr><th class="p-4">Vendor</th><th class="p-4">Event</th><th class="p-4">Status</th><th class="p-4 text-right">Actions</th></tr></thead>
          <tbody class="divide-y">
            <tr v-for="application in applications" :key="application.id" data-table-row>
              <td class="p-4 font-bold text-navy">{{ application.businessName || application.vendorName }}</td><td class="p-4">{{ application.eventTitle }}</td><td class="p-4"><StatusBadge :status="application.status"/></td>
              <td class="p-4 text-right"><button v-if="application.status === 'PENDING'" class="mr-3 font-bold text-success hover:underline" @click="updateStatus(application, 'APPROVED')">Approve</button><button v-if="application.status === 'PENDING'" class="font-bold text-danger hover:underline" @click="updateStatus(application, 'REJECTED')">Reject</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
