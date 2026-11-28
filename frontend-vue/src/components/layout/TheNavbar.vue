<script setup>
import {ref, computed} from 'vue'
import {useWindowScroll} from '@vueuse/core'
import {Menu, MenuButton, MenuItems, MenuItem} from '@headlessui/vue'
import {useRouter} from 'vue-router'
import {useAuth} from '@/composables/useAuth'

const isMobileMenuOpen = ref(false)
const router = useRouter()
const {user, isAuthenticated, logout} = useAuth()

const dashboardRoute = computed(() => user.value?.role === 'ORGANIZER' ? '/organizer-dashboard' : '/vendor-dashboard')

// Reactively track window scroll position
const {y} = useWindowScroll()
const isScrolled = computed(() => y.value > 20)
</script>

<template>
  <header
      class="fixed top-0 w-full z-50 transition-all duration-500 ease-in-out pointer-events-none"
      :class="isScrolled ? 'pt-4 px-4' : 'pt-0 px-0'"
  >
    <!-- Dynamic Navbar Body -->
    <div
        class="mx-auto pointer-events-auto transition-all duration-500 ease-in-out flex items-center justify-between backdrop-blur-md"
        :class="[
        isScrolled
          ? 'max-w-5xl h-16 px-6 bg-white/80 border border-slate-200/60 rounded-full shadow-lg shadow-slate-200/20'
          : 'max-w-full h-20 px-4 md:px-8 bg-white/95 border-b border-slate-200 rounded-none shadow-none'
      ]"
    >
      <!-- Logo -->
      <router-link to="/" class="text-xl md:text-2xl font-extrabold text-navy tracking-tight">
        Vendor<span class="text-primary">Link</span>
      </router-link>

      <!-- Desktop Nav -->
      <nav class="hidden md:flex items-center gap-8 font-medium text-slate-500 text-sm">
        <router-link to="/browse" class="hover:text-primary transition-colors">Browse Events</router-link>
        <router-link to="/pricing" class="hover:text-primary transition-colors">Pricing</router-link>
        <router-link to="/about" class="hover:text-primary transition-colors">About</router-link>
      </nav>

      <!-- Desktop Actions -->
      <div class="hidden md:flex items-center gap-3">
        <router-link v-if="!isAuthenticated" to="/login">
          <el-button text class="!text-navy !font-semibold hover:!bg-slate-100 !rounded-full">Log in</el-button>
        </router-link>
        <router-link v-if="!isAuthenticated" to="/register">
          <el-button type="primary"
                     class="!bg-navy !text-white !border-none !rounded-full hover:shadow-md hover:-translate-y-0.5 transition-all !px-5">
            Talk to us <i class="fa-solid fa-arrow-right ml-2 text-xs"></i>
          </el-button>
        </router-link>

        <!-- User Profile Dropdown -->
        <Menu v-if="isAuthenticated" as="div" class="relative inline-block text-left ml-1">
          <MenuButton
              class="flex items-center gap-2 px-2 py-1 rounded-full border border-slate-200 hover:border-primary/50 transition-colors bg-white text-navy focus:outline-none">
            <div
                class="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold">
              {{ user?.fullName?.charAt(0)?.toUpperCase() || 'U' }}
            </div>
          </MenuButton>
          <transition
              enter-active-class="transition duration-100 ease-out"
              enter-from-class="transform scale-95 opacity-0"
              enter-to-class="transform scale-100 opacity-100"
              leave-active-class="transition duration-75 ease-in"
              leave-from-class="transform scale-100 opacity-100"
              leave-to-class="transform scale-95 opacity-0"
          >
            <MenuItems
                class="absolute right-0 mt-3 w-48 origin-top-right rounded-2xl bg-white shadow-xl ring-1 ring-slate-900/5 focus:outline-none p-2 border border-slate-100">
              <MenuItem v-slot="{ active }">
                <router-link :to="dashboardRoute"
                             :class="[active ? 'bg-slate-50 text-primary' : 'text-slate-700', 'group flex w-full items-center rounded-xl px-3 py-2 text-sm font-medium gap-3 transition-colors']">
                  <i class="fa-solid fa-gauge-high w-4"></i> Dashboard
                </router-link>
              </MenuItem>
              <MenuItem v-slot="{ active }">
                <button
                    @click="logout(); router.push('/')"
                    :class="[active ? 'bg-red-50 text-danger' : 'text-slate-700', 'group flex w-full items-center rounded-xl px-3 py-2 text-sm font-medium gap-3 mt-1 transition-colors w-full text-left']">
                  <i class="fa-solid fa-arrow-right-from-bracket w-4"></i> Sign out
                </button>
              </MenuItem>
            </MenuItems>
          </transition>
        </Menu>
      </div>

      <!-- Mobile Toggle -->
      <button @click="isMobileMenuOpen = !isMobileMenuOpen" class="md:hidden p-2 text-navy" aria-label="Toggle menu">
        <i class="fa-solid" :class="isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'"></i>
      </button>
    </div>

    <!-- Mobile Dropdown -->
    <transition name="slide-down">
      <div v-if="isMobileMenuOpen"
           class="md:hidden absolute top-[calc(100%+10px)] left-4 right-4 bg-white/95 backdrop-blur-xl border border-slate-200 p-4 rounded-2xl shadow-xl flex flex-col gap-2 pointer-events-auto">
        <router-link to="/browse" class="p-3 text-slate-700 font-semibold rounded-xl hover:bg-slate-50"
                     @click="isMobileMenuOpen = false">Browse Events
        </router-link>
        <router-link to="/pricing" class="p-3 text-slate-700 font-semibold rounded-xl hover:bg-slate-50"
                     @click="isMobileMenuOpen = false">Pricing
        </router-link>
        <router-link to="/about" class="p-3 text-slate-700 font-semibold rounded-xl hover:bg-slate-50"
                     @click="isMobileMenuOpen = false">About
        </router-link>
        <div class="border-t border-slate-100 pt-4 flex flex-col gap-2 mt-2">
          <router-link v-if="!isAuthenticated" to="/login" @click="isMobileMenuOpen = false">
            <el-button class="!rounded-xl !h-11 !w-full">Log in</el-button>
          </router-link>
          <router-link v-if="!isAuthenticated" to="/register" @click="isMobileMenuOpen = false">
            <el-button type="primary" class="!bg-navy !text-white !border-none !rounded-xl !h-11 !w-full">Talk to us
            </el-button>
          </router-link>
          <template v-if="isAuthenticated">
            <router-link :to="dashboardRoute" @click="isMobileMenuOpen = false">
              <el-button class="!rounded-xl !h-11 !w-full">Dashboard</el-button>
            </router-link>
            <el-button class="!rounded-xl !h-11 !w-full" @click="logout(); isMobileMenuOpen = false">Sign out</el-button>
          </template>
        </div>
      </div>
    </transition>
  </header>
</template>

<style scoped>
.slide-down-enter-active, .slide-down-leave-active {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
}

.slide-down-enter-from, .slide-down-leave-to {
  transform: translateY(-10px) scale(0.98);
  opacity: 0;
}
</style>
