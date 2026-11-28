<script setup>
import {computed} from 'vue'

const props = defineProps({
  status: {type: String, required: true}
})

const badgeConfig = computed(() => {
  const normalized = props.status?.toUpperCase() || ''
  switch (normalized) {
    case 'APPROVED':
    case 'PAID':
      return {bg: 'bg-success-bg text-success border-success/20', icon: 'fa-circle-check', label: 'Approved'}
    case 'PENDING':
      return {bg: 'bg-warning-bg text-warning border-warning/20', icon: 'fa-clock', label: 'Pending'}
    case 'REJECTED':
      return {bg: 'bg-danger-bg text-danger border-danger/20', icon: 'fa-circle-xmark', label: 'Declined'}
    default:
      return {bg: 'bg-slate-100 text-slate-600 border-slate-200', icon: 'fa-circle-info', label: props.status}
  }
})
</script>

<template>
  <span
      class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors"
      :class="badgeConfig.bg"
  >
    <i class="fa-solid text-[10px]" :class="badgeConfig.icon"></i>
    {{ badgeConfig.label }}
  </span>
</template>
