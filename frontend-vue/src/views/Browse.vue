<script setup>
import {nextTick, onMounted, ref, watch} from 'vue'
import {useRouter} from 'vue-router'
import api from '@/services/api'
import {ElMessage} from 'element-plus'
import fallbackImage from '@/assets/hero.png'
import {animateEntrance, revealStaggered, useGsapContext} from '@/composables/useMotion'

const router = useRouter()
const rootRef = ref(null)
const events = ref([])
const categories = ref([])
const search = ref('')
const categoryId = ref('')
const city = ref('')
const loading = ref(false)

const {run: runHeaderMotion} = useGsapContext(rootRef)
const {run: runCardsMotion} = useGsapContext(rootRef)

const loadEvents = async () => {
  loading.value = true
  try {
    const {data} = await api.get('/events', {
      params: {
        status: 'OPEN',
        search: search.value || undefined,
        categoryId: categoryId.value || undefined,
        city: city.value || undefined
      }
    })
    events.value = data
  } catch {
    ElMessage.error('Unable to load events.')
  } finally {
    loading.value = false
  }
}

watch(events, async (list) => {
  if (!list.length) return
  await nextTick()
  runCardsMotion(() => {
    revealStaggered('[data-browse-card]')
  })
})

onMounted(async () => {
  runHeaderMotion(() => {
    animateEntrance('[data-browse-header]')
  })
  try {
    const {data} = await api.get('/categories')
    categories.value = data
  } catch {
    ElMessage.error('Unable to load categories.')
  }
  await loadEvents()
})
</script>

<template>
  <div ref="rootRef" class="container mx-auto px-4 py-12">
    <div data-browse-header class="mb-8">
      <h1 class="text-4xl font-extrabold text-navy">Browse Events</h1>
      <p class="mt-2 text-slate-500">Find open markets and apply for your next stall.</p>
    </div>
    <form data-browse-header class="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[2fr_1fr_1fr_auto]"
          @submit.prevent="loadEvents">
      <input v-model="search" class="rounded-xl border border-slate-300 px-4 py-3" placeholder="Search events">
      <select v-model="categoryId" class="rounded-xl border border-slate-300 px-4 py-3">
        <option value="">All categories</option>
        <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
      </select>
      <input v-model="city" class="rounded-xl border border-slate-300 px-4 py-3" placeholder="City">
      <el-button native-type="submit" type="primary" :loading="loading" class="!rounded-xl">Search</el-button>
    </form>
    <div v-if="loading" class="py-16 text-center text-slate-500">Loading events...</div>
    <div v-else-if="!events.length" class="rounded-2xl bg-white p-16 text-center text-slate-500">No matching open events.</div>
    <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <article v-for="event in events" :key="event.id"
               data-browse-card
               class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
         <img :src="event.bannerImageUrl || fallbackImage" :alt="event.title" class="h-52 w-full object-cover">
        <div class="p-6">
          <p class="text-xs font-bold uppercase tracking-wider text-primary">{{ event.categoryName || 'Market' }}</p>
          <h2 class="mt-2 text-2xl font-bold text-navy">{{ event.title }}</h2>
          <p class="mt-2 text-sm text-slate-500">{{ event.date }} · {{ event.city }}, {{ event.province }}</p>
          <p class="mt-4 line-clamp-3 text-sm text-slate-600">{{ event.description || 'Discover this market opportunity.' }}</p>
          <button class="mt-5 font-bold text-primary hover:underline" @click="router.push(`/event/${event.id}`)">View details</button>
        </div>
      </article>
    </div>
  </div>
</template>
