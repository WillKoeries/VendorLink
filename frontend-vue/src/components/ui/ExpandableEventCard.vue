<script setup>
import {ref, watch, onUnmounted} from 'vue'

const props = defineProps({
  imageSrc: {type: String, required: true},
  title: {type: String, required: true},
  description: {type: String, required: true},
  badgeText: {type: String, default: null}
})

const isOpen = ref(false)
let previousBodyOverflow = ''
let previousBodyPaddingRight = ''
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const handleKeyDown = (e) => {
  if (e.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

watch(isOpen, (newVal) => {
  if (newVal) {
    previousBodyOverflow = document.body.style.overflow
    previousBodyPaddingRight = document.body.style.paddingRight
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }
    window.addEventListener('keydown', handleKeyDown)
  } else {
    document.body.style.overflow = previousBodyOverflow
    document.body.style.paddingRight = previousBodyPaddingRight
    window.removeEventListener('keydown', handleKeyDown)
  }
})

onUnmounted(() => {
  document.body.style.overflow = previousBodyOverflow
  document.body.style.paddingRight = previousBodyPaddingRight
  window.removeEventListener('keydown', handleKeyDown)
})

// Static animation variants hoisted outside render scope
const MODAL_MOTION_VARIANTS = {
  initial: prefersReducedMotion ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.95, y: 20 },
  enter: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { type: 'spring', stiffness: 300, damping: 25 }
  }
}

const CONTENT_MOTION_VARIANTS = {
  initial: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 },
  enter: {
    opacity: 1,
    y: 0,
    transition: prefersReducedMotion ? { duration: 0 } : { delay: 100 }
  }
}
</script>

<template>
  <div>
    <!-- Outer Card Trigger -->
    <div
        @click="isOpen = true"
        class="cursor-pointer overflow-hidden rounded-2xl bg-white border border-slate-200 hover:border-primary/40 hover:shadow-xl transition-[border-color,box-shadow] duration-300 group shadow-sm flex flex-col h-full"
        role="button"
        tabindex="0"
        @keydown.enter="isOpen = true"
    >
      <div class="relative h-48 w-full overflow-hidden shrink-0 bg-slate-100">
        <img
            :src="imageSrc"
            :alt="title"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span v-if="badgeText"
              class="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-navy shadow-sm">
          {{ badgeText }}
        </span>
      </div>
      <div class="p-5 flex flex-col flex-1">
        <h3 class="text-lg font-bold tracking-tight text-navy mb-1 group-hover:text-primary transition-colors">{{
            title
          }}</h3>
        <p class="text-slate-500 text-xs tracking-wide line-clamp-2 leading-relaxed">{{ description }}</p>
      </div>
    </div>

    <!-- Modal Portal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="isOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8" role="dialog"
             aria-modal="true">
          <div class="absolute inset-0 bg-navy/60 backdrop-blur-md" @click="isOpen = false"></div>

          <div
              v-motion
              :initial="MODAL_MOTION_VARIANTS.initial"
              :enter="MODAL_MOTION_VARIANTS.enter"
              class="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden border border-slate-200 z-10 flex flex-col shadow-2xl max-h-[90vh]"
          >
            <button
                @click="isOpen = false"
                class="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center bg-navy/40 hover:bg-navy/70 rounded-full border border-white/20 text-white transition-colors backdrop-blur-md"
                aria-label="Close dialog"
            >
              <i class="fa-solid fa-xmark text-sm"></i>
            </button>

            <div class="relative h-64 sm:h-80 w-full overflow-hidden shrink-0 bg-slate-100">
              <img :src="imageSrc" :alt="title" class="w-full h-full object-cover"/>
            </div>

            <div class="p-6 sm:p-8 overflow-y-auto custom-scrollbar">
              <h3 class="text-2xl font-extrabold tracking-tight text-navy mb-2">{{ title }}</h3>
              <p class="text-primary text-xs font-bold tracking-wider uppercase mb-6">{{ description }}</p>

              <div
                  v-motion
                  :initial="CONTENT_MOTION_VARIANTS.initial"
                  :enter="CONTENT_MOTION_VARIANTS.enter"
                  class="text-slate-600 text-sm leading-relaxed"
              >
                <slot>
                  <p>Detailed overview of this market event. Submit your application below.</p>
                </slot>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 10px;
}

@media (prefers-reduced-motion: reduce) {
  .fade-enter-active, .fade-leave-active {
  transition: none;
  }
}
</style>
