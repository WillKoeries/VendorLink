<script setup>
import {ref, onMounted, onUnmounted, watch, nextTick} from 'vue'

const props = defineProps({
  modelValue: {type: String, default: ''},
  placeholder: {type: String, default: ''},
  type: {type: String, default: 'text'},
  id: {type: String, default: null},
  ariaLabel: {type: String, default: null}
})

const emit = defineEmits(['update:modelValue'])

const inputRef = ref(null)
const cursorX = ref(0)
const currentX = ref(0)
const isFocused = ref(false)
let animationFrameId = null
let prefersReducedMotion = false

// Shared single canvas context (Prevents GC pressure)
let sharedCanvasCtx = null

const getCanvasContext = () => {
  if (!sharedCanvasCtx) {
    const canvas = document.createElement('canvas')
    sharedCanvasCtx = canvas.getContext('2d')
  }
  return sharedCanvasCtx
}

const updateCaretPosition = () => {
  const el = inputRef.value
  if (!el) return

  const selectionStart = el.selectionStart || 0
  const textVal = el.value || ''
  const substring = textVal.substring(0, selectionStart)

  const ctx = getCanvasContext()
  if (ctx) {
    const style = window.getComputedStyle(el)
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const paddingLeft = parseFloat(style.paddingLeft) || 16
    cursorX.value = paddingLeft + ctx.measureText(substring).width
    if (isFocused.value) {
      scheduleCaretAnimation()
    } else {
      currentX.value = cursorX.value
    }
  }
}

const stopCaretAnimation = () => {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
}

const animateCaret = () => {
  animationFrameId = null
  if (prefersReducedMotion) {
    currentX.value = cursorX.value
    return
  }

  const distance = cursorX.value - currentX.value
  if (Math.abs(distance) < 0.1) {
    currentX.value = cursorX.value
    return
  }

  currentX.value += distance * 0.22
  animationFrameId = requestAnimationFrame(animateCaret)
}

const scheduleCaretAnimation = () => {
  if (prefersReducedMotion) {
    currentX.value = cursorX.value
    return
  }
  if (animationFrameId === null) {
    animationFrameId = requestAnimationFrame(animateCaret)
  }
}

onMounted(() => {
  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  updateCaretPosition()
})

onUnmounted(() => {
  stopCaretAnimation()
})

// Fix: Await nextTick so DOM input value updates before context measurement
watch(
    () => props.modelValue,
    async () => {
      await nextTick()
      updateCaretPosition()
    }
)

const handleInput = (e) => {
  emit('update:modelValue', e.target.value)
  updateCaretPosition()
}

const handleFocus = () => {
  isFocused.value = true
  updateCaretPosition()
}

const handleBlur = () => {
  isFocused.value = false
  stopCaretAnimation()
}
</script>

<template>
  <div class="relative w-full">
    <div class="relative flex items-center">
      <input
          :id="id"
          ref="inputRef"
          :type="type"
          :value="modelValue"
          :placeholder="placeholder"
          :aria-label="ariaLabel"
          @input="handleInput"
          @select="updateCaretPosition"
          @click="updateCaretPosition"
          @keyup="updateCaretPosition"
          @focus="handleFocus"
          @blur="handleBlur"
          class="w-full px-4 py-3.5 bg-white text-navy rounded-xl border border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-[border-color,box-shadow,background-color] font-medium text-base shadow-sm caret-transparent"
      />

      <!-- Caret Overlay (Hidden from screen readers) -->
      <div
          v-if="isFocused"
          aria-hidden="true"
          class="absolute top-1/2 -translate-y-1/2 w-[2px] h-5 bg-primary pointer-events-none rounded-full shadow-[0_0_8px_rgba(37,99,235,0.6)] will-change-transform"
          :style="{ transform: `translate(${currentX}px, -50%)` }"
      ></div>
    </div>
  </div>
</template>
