<script setup>
import FaqAccordion from '@/components/ui/FaqAccordion.vue'
</script>

<template>
  <div class="container mx-auto px-4 py-16">
    <div class="text-center max-w-2xl mx-auto mb-16">
      <span
          class="inline-block px-3 py-1 rounded-full bg-primary-soft text-primary text-xs font-bold uppercase tracking-widest mb-4">Transparent Pricing</span>
      <h1 class="text-4xl md:text-5xl font-extrabold text-navy mb-4">Simple, predictable pricing for everyone.</h1>
      <p class="text-slate-500 text-lg">No hidden fees. Pay only when you book or host an event.</p>
    </div>

    <div class="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-24">
      <!-- Vendor Card -->
      <div class="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:shadow-xl transition-[box-shadow,border-color] duration-300">
        <h3 class="text-2xl font-bold text-navy mb-2">For Vendors</h3>
        <p class="text-slate-500 text-sm mb-6">Browse and apply to unlimited market events nationwide.</p>
        <div class="text-4xl font-extrabold text-navy mb-6">Free <span class="text-base font-medium text-slate-400">/ account</span>
        </div>
        <ul class="space-y-3 text-sm text-slate-600 mb-8">
          <li class="flex items-center gap-2"><i class="fa-solid fa-check text-success"></i> Free profile creation</li>
          <li class="flex items-center gap-2"><i class="fa-solid fa-check text-success"></i> Unlimited stall
            applications
          </li>
          <li class="flex items-center gap-2"><i class="fa-solid fa-check text-success"></i> Secure PayFast payment
            processing
          </li>
        </ul>
        <router-link to="/register">
          <el-button class="!w-full !h-12 !rounded-xl !font-bold">Get Started</el-button>
        </router-link>
      </div>

      <!-- Organiser Card -->
      <div class="bg-white rounded-3xl p-8 border-2 border-primary shadow-lg relative">
        <span
            class="absolute -top-3.5 right-8 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Popular</span>
        <h3 class="text-2xl font-bold text-navy mb-2">For Organisers</h3>
        <p class="text-slate-500 text-sm mb-6">Host markets, manage applications, and automate stall fee collection.</p>
        <div class="text-4xl font-extrabold text-navy mb-6">5% <span class="text-base font-medium text-slate-400">per stall booking</span>
        </div>
        <ul class="space-y-3 text-sm text-slate-600 mb-8">
          <li class="flex items-center gap-2"><i class="fa-solid fa-check text-success"></i> Unlimited event listings
          </li>
          <li class="flex items-center gap-2"><i class="fa-solid fa-check text-success"></i> Automated vendor approval
            dashboard
          </li>
          <li class="flex items-center gap-2"><i class="fa-solid fa-check text-success"></i> Payouts direct to your bank
            account
          </li>
        </ul>
        <router-link to="/register">
          <el-button type="primary" class="!w-full !h-12 !bg-primary !border-none !rounded-xl !font-bold">List an
            Event
          </el-button>
        </router-link>
      </div>
    </div>

    <!-- FAQ -->
    <section>
      <div class="text-center mb-10">
        <h2 class="text-2xl font-bold text-navy">Frequently Asked Questions</h2>
      </div>
      <FaqAccordion/>
    </section>
  </div>
</template>
