<script setup>
import {computed, onMounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import api from '@/services/api'
import {useAuth} from '@/composables/useAuth'

const route = useRoute()
const router = useRouter()
const {user, isAuthenticated} = useAuth()
const status = ref('CHECKING')
const subscription = ref(null)
const paymentId = computed(() => String(route.query.payment_id || route.query.m_payment_id || route.query.merchantPaymentId || sessionStorage.getItem('vl_pending_payment_id') || ''))
const pendingInfo = ref(null)
const planNames = {
  PROFESSIONAL_VENDOR: 'Professional Vendor',
  COMMERCIAL_BRAND: 'Commercial Brand',
  MARKET_OPERATOR: 'Market Operator',
}
const dashboardRoute = computed(() => user.value?.role === 'VENDOR' ? '/vendor-dashboard' : '/organizer-dashboard')
const statusTitle = computed(() => ({
  CHECKING: 'Checking payment status',
  COMPLETED: 'Payment successful',
  PENDING: 'Payment confirmation pending',
  CANCELLED: 'Payment cancelled',
  FAILED: 'Payment not completed',
  LOGIN_REQUIRED: 'Sign in to verify your payment',
  UNKNOWN: 'Payment status unavailable',
}[status.value] || 'Payment status'))
const statusMessage = computed(() => ({
  CHECKING: 'Please wait while we confirm your transaction with PayFast.',
  COMPLETED: 'Your payment has been confirmed and your plan is active.',
  PENDING: 'PayFast is still processing the confirmation. You can check again shortly.',
  CANCELLED: 'Checkout was cancelled. You have not been charged for this transaction.',
  FAILED: 'The payment did not complete. You can return to pricing and try again.',
  LOGIN_REQUIRED: 'Your payment can only be verified while signed in to the account that started it.',
  UNKNOWN: 'We could not confirm this payment. Please sign in and check again, or contact support.',
}[status.value] || ''))

const readPendingInfo = () => {
  try {
    pendingInfo.value = JSON.parse(sessionStorage.getItem('vl_pending_payment') || 'null')
  } catch {
    pendingInfo.value = null
  }
}

const fetchStatus = async () => {
  const {data} = paymentId.value
    ? await api.get(`/payfast/subscriptions/${encodeURIComponent(paymentId.value)}`)
    : await api.get('/payfast/subscriptions/active')
  return data
}

const loadStatus = async () => {
  readPendingInfo()
  const paymentResult = String(route.query.payment || '').toLowerCase()
  if (!isAuthenticated.value) {
    status.value = 'LOGIN_REQUIRED'
    return
  }

  try {
    subscription.value = await fetchStatus()
    if (paymentResult === 'complete' && subscription.value.status === 'PENDING' && paymentId.value) {
      try {
        subscription.value = (await api.post(`/payfast/subscriptions/${encodeURIComponent(paymentId.value)}/confirm-sandbox`)).data
      } catch {
        // The sandbox confirmation endpoint is disabled for live PayFast payments.
      }
      for (let attempt = 0; attempt < 2 && subscription.value.status === 'PENDING'; attempt += 1) {
        await new Promise(resolve => setTimeout(resolve, 2000))
        subscription.value = await fetchStatus()
      }
    }
    status.value = subscription.value.status || 'UNKNOWN'
    if (status.value === 'COMPLETED') {
      sessionStorage.removeItem('vl_pending_payment')
      sessionStorage.removeItem('vl_pending_payment_id')
    }
  } catch {
    status.value = 'UNKNOWN'
  }
}

const signIn = () => router.push({name: 'Login', query: {redirect: route.fullPath}})
const formattedAmount = computed(() => {
  const amount = subscription.value?.amount ?? pendingInfo.value?.amount
  return amount == null ? '' : new Intl.NumberFormat('en-ZA', {style: 'currency', currency: 'ZAR'}).format(Number(amount))
})
const formattedDate = computed(() => {
  const date = subscription.value?.completedAt || subscription.value?.createdAt
  return date ? new Date(date).toLocaleString('en-ZA') : ''
})

onMounted(loadStatus)
</script>

<template>
  <section class="container mx-auto flex min-h-[65vh] items-center justify-center px-4 py-12">
    <div class="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl md:p-12" aria-live="polite">
      <div class="mb-5 flex h-16 w-16 items-center justify-center rounded-full text-2xl" :class="status === 'COMPLETED' ? 'bg-green-100 text-success' : status === 'CHECKING' || status === 'PENDING' ? 'bg-blue-100 text-primary' : 'bg-amber-100 text-warning'">
        <i v-if="status === 'CHECKING'" class="fa-solid fa-spinner fa-spin"></i>
        <i v-else-if="status === 'COMPLETED'" class="fa-solid fa-circle-check"></i>
        <i v-else class="fa-solid fa-circle-info"></i>
      </div>
      <h1 class="text-3xl font-extrabold text-navy">{{ statusTitle }}</h1>
      <p class="mt-3 leading-relaxed text-slate-500">{{ statusMessage }}</p>

      <dl v-if="subscription" class="mt-8 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-5">
        <div class="flex justify-between gap-4 py-4"><dt class="text-sm text-slate-500">Plan</dt><dd class="text-right font-bold text-navy">{{ planNames[subscription.plan] || subscription.plan }}</dd></div>
        <div class="flex justify-between gap-4 py-4"><dt class="text-sm text-slate-500">Billing</dt><dd class="text-right font-bold text-navy">{{ subscription.billingCycle === 'ANNUAL' ? 'Annual' : 'Monthly' }}</dd></div>
        <div v-if="formattedAmount" class="flex justify-between gap-4 py-4"><dt class="text-sm text-slate-500">Amount</dt><dd class="text-right font-bold text-navy">{{ formattedAmount }}</dd></div>
        <div v-if="formattedDate" class="flex justify-between gap-4 py-4"><dt class="text-sm text-slate-500">Date</dt><dd class="text-right text-sm text-navy">{{ formattedDate }}</dd></div>
        <div v-if="subscription.merchantPaymentId" class="flex justify-between gap-4 py-4"><dt class="text-sm text-slate-500">Reference</dt><dd class="text-right text-sm text-navy">{{ subscription.merchantPaymentId }}</dd></div>
      </dl>
      <p v-else-if="pendingInfo" class="mt-5 text-sm text-slate-500">{{ pendingInfo.planName }} · {{ pendingInfo.billingCycle === 'ANNUAL' ? 'Annual' : 'Monthly' }}</p>

      <div class="mt-8 flex flex-wrap gap-3">
        <el-button v-if="status === 'LOGIN_REQUIRED'" type="primary" class="!rounded-xl" @click="signIn">Sign in to verify</el-button>
        <el-button v-if="status === 'PENDING' || status === 'UNKNOWN'" type="primary" class="!rounded-xl" @click="loadStatus">Check status</el-button>
        <el-button v-if="status === 'COMPLETED'" type="primary" class="!rounded-xl" @click="router.push(dashboardRoute)">Go to dashboard</el-button>
        <el-button v-if="status !== 'LOGIN_REQUIRED'" class="!rounded-xl" @click="router.push('/pricing')">View pricing</el-button>
        <el-button v-if="status === 'CANCELLED' || status === 'FAILED'" type="primary" class="!rounded-xl" @click="router.push('/pricing')">Try again</el-button>
      </div>
    </div>
  </section>
</template>
