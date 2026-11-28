<!-- src/components/layout/TheFooter.vue -->
<template>
  <footer class="bg-navy text-slate-400 py-16 mt-auto">
    <div class="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-10">
      <div class="space-y-4 md:col-span-2">
        <router-link to="/" class="text-2xl font-extrabold text-white tracking-tight">
          Vendor<span class="text-primary">Link</span>
        </router-link>
        <p class="text-sm text-slate-400 max-w-sm leading-relaxed">
          Connecting vendors with event organisers across South Africa. Simplify applications, manage stalls, and grow your market business.
        </p>
      </div>

      <div>
        <h4 class="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Navigation</h4>
        <ul class="space-y-2 text-sm">
          <li><router-link to="/browse" class="hover:text-white transition-colors">Browse Events</router-link></li>
          <li><router-link to="/pricing" class="hover:text-white transition-colors">Pricing</router-link></li>
          <li><router-link to="/about" class="hover:text-white transition-colors">About Us</router-link></li>
        </ul>
      </div>

      <div>
        <h4 class="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Account</h4>
        <ul class="space-y-2 text-sm">
          <li><router-link to="/login" class="hover:text-white transition-colors">Vendor Login</router-link></li>
          <li><router-link to="/register" class="hover:text-white transition-colors">Register as Organiser</router-link></li>
        </ul>
      </div>
    </div>

    <div class="container mx-auto px-4 border-t border-slate-800 mt-12 pt-8 text-center text-xs text-slate-500">
      &copy; {{ new Date().getFullYear() }} VendorLink. All rights reserved.
    </div>
  </footer>
</template>
