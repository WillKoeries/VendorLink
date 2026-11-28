<script setup>
import {ref} from 'vue'
import Calendar from 'primevue/calendar'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [new Date(2026, 11, 15), new Date(2027, 0, 10)]
  }
})

const emit = defineEmits(['update:modelValue'])

const selectedDateRange = ref(props.modelValue)

const handleChange = (val) => {
  emit('update:modelValue', val)
}
</script>

<template>
  <div class="flex flex-col items-center w-full max-w-fit mx-auto">
    <div class="p-2 bg-white border border-slate-200 rounded-2xl shadow-sm">
      <Calendar
          v-model="selectedDateRange"
          @update:modelValue="handleChange"
          selectionMode="range"
          :numberOfMonths="2"
          inline
          class="custom-minimal-calendar"
      />
    </div>
    <p class="mt-4 text-center text-xs text-slate-500 font-medium" role="region">
      Two-month range picker
    </p>
  </div>
</template>

<style scoped>
:deep(.p-datepicker) {
  border: none;
  background: transparent;
  padding: 0.5rem;
}

:deep(.p-datepicker-header) {
  border-bottom: none;
  background: transparent;
  padding: 0.5rem 0.5rem 1rem 0.5rem;
}

:deep(.p-datepicker-title) {
  font-weight: 600;
  color: var(--navy, #0f172a);
}

:deep(.p-datepicker-group) {
  border-left: none !important;
}

:deep(.p-datepicker table td) {
  padding: 0.15rem;
}

:deep(.p-datepicker table td > span) {
  border-radius: 8px;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

:deep(.p-highlight) {
  background-color: #2563eb !important;
  color: white !important;
}
</style>
