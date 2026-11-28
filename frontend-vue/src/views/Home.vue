<script setup>
import {nextTick, onMounted, ref} from 'vue'
import {useRouter} from 'vue-router'
import api from '@/services/api'
import {ElMessage} from 'element-plus'
import fallbackImage from '@/assets/hero.png'
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  prefersReducedMotion,
  revealStaggered,
  useGsapContext,
} from '@/composables/useMotion'

const router = useRouter()
const rootRef = ref(null)
const events = ref([])
const loading = ref(true)

const {run: runHeroMotion} = useGsapContext(rootRef)
const {run: runCardsMotion} = useGsapContext(rootRef)

const loadEvents = async () => {
  try {
    const {data} = await api.get('/events', {params: {status: 'OPEN'}})
    events.value = data.slice(0, 3)
  } catch {
    ElMessage.error('Unable to load upcoming events.')
  } finally {
    loading.value = false
    await nextTick()
    runCardsMotion(() => {
      revealStaggered('[data-event-card]')
    })
  }
}

const formatDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-ZA', {
  day: 'numeric', month: 'short', year: 'numeric'
}) : 'Date to be confirmed'

onMounted(() => {
  runHeroMotion((gsap) => {
    if (!prefersReducedMotion()) {
      const tl = gsap.timeline({defaults: {ease: MOTION_EASE.out}})
      tl.from('[data-hero-stagger]', {
        opacity: 0,
        y: 20,
        duration: MOTION_DURATION.base,
        stagger: MOTION_STAGGER.hero,
        clearProps: 'transform',
      }).from(
        '[data-hero-image]',
        {
          opacity: 0,
          scale: 0.96,
          y: 24,
          duration: MOTION_DURATION.slow,
          clearProps: 'transform',
        },
        '-=0.35'
      )

      gsap.to('[data-hero-image]', {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-hero-section]',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }

    revealStaggered('[data-section-header]', {y: 16})
  })

  loadEvents()
})
</script>

<template>
  <div ref="rootRef">
    <section data-hero-section class="bg-navy text-white overflow-hidden">
      <div class="container mx-auto grid gap-10 px-4 py-20 md:grid-cols-2 md:items-center">
        <div>
          <p data-hero-stagger class="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-blue-300">VendorLink</p>
          <h1 data-hero-stagger class="mb-6 text-4xl font-extrabold tracking-tight md:text-6xl">Find your next market opportunity.</h1>
          <p data-hero-stagger class="mb-8 max-w-xl text-lg leading-relaxed text-slate-300">
            Connect with organisers, apply for stalls, and grow your business at events across South Africa.
          </p>
          <div data-hero-stagger class="flex flex-wrap gap-3">
            <el-button type="primary" size="large" class="!rounded-xl !font-bold" @click="router.push('/browse')">
              Browse Events
            </el-button>
            <el-button size="large" class="!rounded-xl !font-bold" @click="router.push('/register')">
              Join VendorLink
            </el-button>
          </div>
        </div>
        <img data-hero-image
             src="@/assets/hero.png" alt="Market vendors" class="max-h-96 w-full rounded-3xl object-cover shadow-2xl">
      </div>
    </section>

    <section class="container mx-auto px-4 py-16">
      <div data-section-header class="mb-8 flex items-end justify-between gap-4">
        <div>
          <p class="text-sm font-bold uppercase tracking-wider text-primary">Open opportunities</p>
          <h2 class="text-3xl font-extrabold text-navy">Upcoming events</h2>
        </div>
        <router-link to="/browse" class="text-sm font-bold text-primary hover:underline">View all</router-link>
      </div>
      <div v-if="loading" class="py-12 text-center text-slate-500">Loading events...</div>
      <div v-else-if="!events.length" class="rounded-2xl bg-white p-12 text-center text-slate-500 shadow-sm">
        No open events are available yet.
      </div>
      <div v-else class="grid gap-6 md:grid-cols-3">
        <article v-for="event in events" :key="event.id"
                 data-event-card
                 class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
           <img :src="event.bannerImageUrl || fallbackImage" :alt="event.title"
               class="h-48 w-full object-cover">
          <div class="p-5">
            <p class="mb-2 text-xs font-bold uppercase tracking-wider text-primary">{{ event.categoryName || 'Market' }}</p>
            <h3 class="mb-2 text-xl font-bold text-navy">{{ event.title }}</h3>
            <p class="mb-4 text-sm text-slate-500">{{ formatDate(event.date) }} · {{ event.city }}</p>
            <button class="font-bold text-primary hover:underline" @click="router.push(`/event/${event.id}`)">View event</button>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
