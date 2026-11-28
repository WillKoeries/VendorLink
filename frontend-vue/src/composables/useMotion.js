import { onUnmounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const MOTION_EASE = {
  out: 'power3.out',
  in: 'power2.in',
  inOut: 'power2.inOut',
}

export const MOTION_DURATION = {
  fast: 0.18,
  route: 0.32,
  base: 0.45,
  slow: 0.7,
}

export const MOTION_STAGGER = {
  hero: 0.08,
  cards: 0.07,
  rows: 0.04,
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Manages a scoped GSAP context tied to a Vue component ref and reverts it on unmount.
 */
export function useGsapContext(scopeRef) {
  let ctx = null

  const run = (callback) => {
    if (!scopeRef.value) return
    ctx?.revert()
    ctx = gsap.context(() => callback(gsap, ScrollTrigger), scopeRef.value)
  }

  onUnmounted(() => {
    ctx?.revert()
    ctx = null
  })

  return { run }
}

/**
 * Reveals a collection of elements with a ScrollTrigger-batched stagger.
 */
export function revealStaggered(targets, options = {}) {
  const {
    y = 20,
    duration = MOTION_DURATION.base,
    stagger = MOTION_STAGGER.cards,
    start = 'top 88%',
  } = options

  const elements = gsap.utils.toArray(targets)
  if (!elements.length) return

  if (prefersReducedMotion()) {
    gsap.set(elements, { opacity: 1, y: 0, clearProps: 'transform' })
    return
  }

  gsap.set(elements, { opacity: 0, y })
  ScrollTrigger.batch(elements, {
    start,
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: MOTION_EASE.out,
        overwrite: 'auto',
        clearProps: 'transform',
      })
    },
  })
}

/**
 * Animates above-the-fold or post-load elements immediately with a clean stagger.
 */
export function animateEntrance(targets, options = {}) {
  const {
    y = 18,
    duration = MOTION_DURATION.base,
    stagger = MOTION_STAGGER.cards,
    delay = 0,
  } = options

  const elements = gsap.utils.toArray(targets)
  if (!elements.length) return

  if (prefersReducedMotion()) {
    gsap.set(elements, { opacity: 1, y: 0, clearProps: 'transform' })
    return
  }

  gsap.fromTo(
    elements,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      stagger,
      delay,
      ease: MOTION_EASE.out,
      clearProps: 'transform',
    }
  )
}

export { gsap, ScrollTrigger }
