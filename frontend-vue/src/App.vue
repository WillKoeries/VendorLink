<script setup>
import TheNavbar from '@/components/layout/TheNavbar.vue'
import TheFooter from '@/components/layout/TheFooter.vue'
import {
  gsap,
  ScrollTrigger,
  MOTION_DURATION,
  MOTION_EASE,
  prefersReducedMotion,
} from '@/composables/useMotion'

const onRouteLeave = (el, done) => {
  if (prefersReducedMotion()) {
    done()
    return
  }
  gsap.to(el, {
    opacity: 0,
    y: -8,
    duration: MOTION_DURATION.fast,
    ease: MOTION_EASE.in,
    onComplete: done,
  })
}

const onRouteEnter = (el, done) => {
  if (prefersReducedMotion()) {
    ScrollTrigger.refresh()
    done()
    return
  }
  gsap.fromTo(
    el,
    {opacity: 0, y: 12},
    {
      opacity: 1,
      y: 0,
      duration: MOTION_DURATION.route,
      ease: MOTION_EASE.out,
      clearProps: 'transform',
      onComplete: () => {
        ScrollTrigger.refresh()
        done()
      },
    }
  )
}
</script>

<template>
  <div class="min-h-screen flex flex-col font-sans relative">
    <TheNavbar/>

    <div class="h-20"></div>

    <main class="flex-1 flex flex-col">
      <router-view v-slot="{ Component, route }">
        <transition
          mode="out-in"
          :css="false"
          @enter="onRouteEnter"
          @leave="onRouteLeave"
        >
          <component :is="Component" :key="route.path"/>
        </transition>
      </router-view>
    </main>

    <TheFooter/>
  </div>
</template>