<script setup>
import {computed, onMounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'
import FaqAccordion from '@/components/ui/FaqAccordion.vue'
import api from '@/services/api'
import {useAuth} from '@/composables/useAuth'

const router = useRouter()
const route = useRoute()
const {user, isAuthenticated} = useAuth()
const audience = ref(user.value?.role === 'ORGANIZER' ? 'ORGANIZER' : 'VENDOR')
const billingCycle = ref('MONTHLY')
const startingPlan = ref('')

const plans = {
  VENDOR: [
    {name: 'Casual Trader', code: '', monthly: 0, annual: 0, description: 'For weekend pop-ups and small artisans getting started.', features: ['Apply to up to 3 events per month', 'Vendor profile', 'Application status tracking', 'In-app notifications']},
    {name: 'Professional Vendor', code: 'PROFESSIONAL_VENDOR', monthly: 99, annual: 948, description: 'For established traders, food trucks and regular market businesses.', featured: true, features: ['Unlimited event applications', 'Featured badge for organisers', 'Priority directory placement', 'Booking analytics']},
    {name: 'Commercial Brand', code: 'COMMERCIAL_BRAND', monthly: 199, annual: 1908, description: 'For multi-market franchises, food truck fleets and high-volume retail.', features: ['Everything in Professional', 'Up to 5 mobile stalls or branches', 'Top placement in organiser searches', 'Priority support']},
  ],
  ORGANIZER: [
    {name: 'Community Host', code: '', monthly: 0, annual: 0, description: 'For community groups and first-time event organisers.', features: ['Publish market events', 'Manage vendor applications', 'Track stall availability', 'In-app notifications']},
    {name: 'Market Operator', code: 'MARKET_OPERATOR', monthly: 499, annual: 4788, description: 'For organisers running regular markets and festivals.', featured: true, features: ['Unlimited event listings', 'Vendor application management', 'Event performance analytics', 'Priority support']},
    {name: 'City & Enterprise', code: '', monthly: null, annual: null, description: 'For municipalities and large event programmes.', features: ['Multiple organiser accounts', 'Custom analytics and reporting', 'Account management and training', 'Dedicated support']},
  ],
}

const visiblePlans = computed(() => plans[audience.value])
const formatPrice = (plan) => {
  if (plan.monthly === null) return 'Custom'
  if (!plan.monthly) return 'Free'
  return billingCycle.value === 'ANNUAL' ? `R ${plan.annual.toLocaleString('en-ZA')} / year` : `R ${plan.monthly}`
}

const submitPayFastForm = (redirect) => {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = redirect.processUrl
  form.hidden = true
  Object.entries(redirect.fields || {}).forEach(([name, value]) => {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  })
  document.body.appendChild(form)
  form.submit()
}

const startPlan = async (plan) => {
  if (!isAuthenticated.value) {
    const redirect = router.resolve({name: 'Pricing', query: {plan: plan.code, billingCycle: billingCycle.value}}).fullPath
    router.push({name: 'Login', query: {redirect}})
    return
  }
  if (user.value?.role !== audience.value && user.value?.role !== 'ADMIN') {
    ElMessage.warning(`This plan is for ${audience.value === 'VENDOR' ? 'vendors' : 'organisers'}.`)
    return
  }

  startingPlan.value = plan.code
  try {
    const {data} = await api.post('/payfast/subscriptions', {
      plan: plan.code,
      billingCycle: billingCycle.value,
    })
    const pending = {
      plan: plan.code,
      planName: plan.name,
      billingCycle: billingCycle.value,
      amount: billingCycle.value === 'ANNUAL' ? plan.annual : plan.monthly,
      timestamp: Date.now(),
    }
    sessionStorage.setItem('vl_pending_payment', JSON.stringify(pending))
    if (data.merchantPaymentId) sessionStorage.setItem('vl_pending_payment_id', data.merchantPaymentId)

    if (data.simulatorEnabled) {
      await api.post(`/payfast/subscriptions/${encodeURIComponent(data.merchantPaymentId)}/confirm-sandbox`)
      await router.push({name: 'PaymentStatus', query: {payment: 'complete', payment_id: data.merchantPaymentId}})
      return
    }
    submitPayFastForm(data)
  } catch {
    // Error feedback is displayed by the shared API interceptor.
  } finally {
    startingPlan.value = ''
  }
}

const resumeSelectedPlan = async () => {
  const planCode = typeof route.query.plan === 'string' ? route.query.plan : ''
  const plan = Object.values(plans).flat().find(candidate => candidate.code && candidate.code === planCode)
  if (!plan) return

  audience.value = plans.VENDOR.includes(plan) ? 'VENDOR' : 'ORGANIZER'
  if (route.query.billingCycle === 'ANNUAL' || route.query.billingCycle === 'MONTHLY') {
    billingCycle.value = route.query.billingCycle
  }
  if (!isAuthenticated.value) {
    await startPlan(plan)
    return
  }

  const query = {...route.query}
  delete query.plan
  delete query.billingCycle
  await router.replace({name: 'Pricing', query})
  await startPlan(plan)
}

onMounted(resumeSelectedPlan)
</script>

<template>
  <div class="container mx-auto px-4 py-16">
    <div class="mx-auto mb-12 max-w-3xl text-center">
      <span class="mb-4 inline-block rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">Transparent pricing</span>
      <h1 class="mb-4 text-4xl font-extrabold text-navy md:text-5xl">Plans that grow with your market.</h1>
      <p class="text-lg text-slate-500">Choose a plan for your work. Stall fees are separate and set by each event organiser.</p>
    </div>

    <div class="mx-auto mb-8 grid max-w-md grid-cols-2 rounded-2xl bg-slate-100 p-1.5">
      <button type="button" class="rounded-xl py-3 text-sm font-bold transition" :class="audience === 'VENDOR' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'" @click="audience = 'VENDOR'">For vendors</button>
      <button type="button" class="rounded-xl py-3 text-sm font-bold transition" :class="audience === 'ORGANIZER' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'" @click="audience = 'ORGANIZER'">For organisers</button>
    </div>

    <div class="mb-8 flex items-center justify-center gap-3 text-sm text-slate-600">
      <span :class="billingCycle === 'MONTHLY' ? 'font-bold text-navy' : ''">Monthly</span>
      <el-switch v-model="billingCycle" active-value="ANNUAL" inactive-value="MONTHLY" />
      <span :class="billingCycle === 'ANNUAL' ? 'font-bold text-navy' : ''">Annual <span class="text-success">(save 20%)</span></span>
    </div>

    <div class="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
      <article v-for="plan in visiblePlans" :key="plan.name" class="relative flex flex-col rounded-3xl border bg-white p-7 shadow-sm" :class="plan.featured ? 'border-2 border-primary shadow-lg' : 'border-slate-200'">
        <span v-if="plan.featured" class="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">Most popular</span>
        <h2 class="text-2xl font-bold text-navy">{{ plan.name }}</h2>
        <p class="mt-2 min-h-12 text-sm text-slate-500">{{ plan.description }}</p>
        <p class="my-6 text-3xl font-extrabold text-navy">{{ formatPrice(plan) }}<span v-if="plan.monthly && billingCycle === 'MONTHLY'" class="text-sm font-medium text-slate-400"> / month</span></p>
        <ul class="mb-8 flex-1 space-y-3 text-sm text-slate-600">
          <li v-for="feature in plan.features" :key="feature" class="flex gap-2"><i class="fa-solid fa-check mt-1 text-success"></i><span>{{ feature }}</span></li>
        </ul>
        <a v-if="plan.monthly === null" href="mailto:support@vendorlink.co.za?subject=VendorLink%20Enterprise%20enquiry" class="flex h-12 items-center justify-center rounded-xl border border-slate-200 font-bold text-navy hover:bg-slate-50">Contact our team</a>
        <router-link v-else-if="!plan.code" :to="{name: 'Register', query: {role: audience}}">
          <el-button class="!h-12 !w-full !rounded-xl !font-bold">Start for free</el-button>
        </router-link>
        <el-button v-else :type="plan.featured ? 'primary' : 'default'" :loading="startingPlan === plan.code" class="!h-12 !w-full !rounded-xl !font-bold" @click="startPlan(plan)">
          {{ plan.name === 'Professional Vendor' ? 'Get started with Pro' : plan.name === 'Commercial Brand' ? 'Register your brand' : 'Choose Market Operator' }}
        </el-button>
      </article>
    </div>

    <p class="mx-auto my-10 max-w-3xl text-center text-sm text-slate-500"><i class="fa-solid fa-circle-info mr-2 text-primary"></i>Paid plans are processed securely through PayFast and only activate after payment confirmation.</p>
    <section class="mx-auto max-w-4xl">
      <div class="mb-8 text-center"><h2 class="text-2xl font-bold text-navy">Frequently asked questions</h2></div>
      <FaqAccordion />
    </section>
  </div>
</template>
