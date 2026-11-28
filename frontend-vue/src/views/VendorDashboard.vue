<script setup>
import {nextTick, onMounted, ref, watch} from 'vue'
import api from '@/services/api'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import {ElMessage} from 'element-plus'
import {animateEntrance, MOTION_STAGGER, revealStaggered, useGsapContext} from '@/composables/useMotion'

const rootRef = ref(null)
const applications = ref([])
const loading = ref(true)

const {run: runKpiMotion} = useGsapContext(rootRef)
const {run: runRowsMotion} = useGsapContext(rootRef)

const loadApplications = async () => {
  try {
    const {data} = await api.get('/applications/my')
    applications.value = data
  } catch {
    ElMessage.error('Unable to load your applications.')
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

const cancelApplication = async (id) => {
  try {
    await api.delete(`/applications/${id}`)
    await loadApplications()
    ElMessage.success('Application cancelled.')
  } catch {
    // API interceptor displays the server error.
  }
}

onMounted(() => {
  runKpiMotion(() => {
    animateEntrance('[data-kpi-card]')
  })
  loadApplications()
})
</script>

<template>
  <div ref="rootRef" class="container mx-auto px-4 py-10">
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-extrabold text-navy">Vendor Dashboard</h1>
        <p class="text-sm text-slate-500">Track your market stall applications.</p>
      </div>
      <router-link to="/browse" class="font-bold text-primary hover:underline">Find events</router-link>
    </div>
    <div class="mb-10 grid gap-6 sm:grid-cols-3">
      <div data-kpi-card class="rounded-2xl border border-slate-200 bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Total</span><strong class="mt-1 block text-3xl text-navy">{{ applications.length }}</strong></div>
      <div data-kpi-card class="rounded-2xl border border-slate-200 bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Approved</span><strong class="mt-1 block text-3xl text-success">{{ applications.filter(a => a.status === 'APPROVED').length }}</strong></div>
      <div data-kpi-card class="rounded-2xl border border-slate-200 bg-white p-6"><span class="text-xs font-bold uppercase text-slate-400">Pending</span><strong class="mt-1 block text-3xl text-warning">{{ applications.filter(a => a.status === 'PENDING').length }}</strong></div>
    </div>
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div v-if="loading" class="p-12 text-center text-slate-500">Loading applications...</div>
      <div v-else-if="!applications.length" class="p-12 text-center text-slate-500">You have not applied to any events yet.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs uppercase text-slate-400"><tr><th class="p-4">Event</th><th class="p-4">Date</th><th class="p-4">Fee</th><th class="p-4">Status</th><th class="p-4"></th></tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="application in applications" :key="application.id" data-table-row>
              <td class="p-4 font-bold text-navy">{{ application.eventTitle }}</td>
              <td class="p-4">{{ application.eventDate }}</td>
              <td class="p-4">R {{ application.stallFee ?? 0 }}</td>
              <td class="p-4"><StatusBadge :status="application.status"/></td>
              <td class="p-4 text-right"><button v-if="['PENDING', 'APPROVED'].includes(application.status)" class="font-bold text-danger hover:underline" @click="cancelApplication(application.id)">Cancel</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
