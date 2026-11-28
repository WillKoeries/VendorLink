<script setup>
import {Disclosure, DisclosureButton, DisclosurePanel} from '@headlessui/vue'

const props = defineProps({
  faqs: {
    type: Array,
    default: () => [
      {
        question: "How do stall payments work?",
        answer: "Stall fees are processed securely via PayFast when an organiser approves your application. The funds are held safely until the event is confirmed."
      },
      {
        question: "Can I apply for multiple events at once?",
        answer: "Absolutely. You can apply to as many open events as you'd like and track them directly from your Vendor Dashboard."
      },
      {
        question: "What happens if an event gets cancelled?",
        answer: "If an organiser cancels an event, any paid stall fees are automatically queued for a full refund back to your original payment method."
      },
      {
        question: "Do I need to upload my product photos every time?",
        answer: "No. Once you complete your Vendor Profile with your business details and photos, they are automatically attached to every application."
      }
    ]
  }
})
</script>

<template>
  <div class="w-full max-w-3xl mx-auto space-y-4">
    <Disclosure
        v-for="(faq, index) in faqs"
        :key="index"
        v-slot="{ open }"
    >
      <div
          class="bg-white border transition-colors duration-300 rounded-2xl shadow-sm overflow-hidden"
          :class="open ? 'border-primary/30 ring-1 ring-primary/10' : 'border-slate-200 hover:border-slate-300'"
      >
        <DisclosureButton class="flex w-full justify-between items-center px-6 py-5 text-left focus:outline-none">
          <span
              class="font-semibold text-base transition-colors duration-200"
              :class="open ? 'text-primary' : 'text-navy'"
          >
            {{ faq.question }}
          </span>
          <div
              class="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-300"
              :class="open ? 'border-primary/20 bg-primary-light text-primary' : 'border-slate-200 bg-slate-50 text-slate-400'"
          >
            <i
                class="fa-solid fa-chevron-down text-sm transition-transform duration-300 ease-out"
                :class="open ? 'rotate-180' : 'rotate-0'"
            ></i>
          </div>
        </DisclosureButton>

        <transition
            enter-active-class="transition-[max-height,opacity] duration-300 ease-in-out overflow-hidden"
            enter-from-class="max-h-0 opacity-0"
            enter-to-class="max-h-[500px] opacity-100"
            leave-active-class="transition-[max-height,opacity] duration-250 ease-in-out overflow-hidden"
            leave-from-class="max-h-[500px] opacity-100"
            leave-to-class="max-h-0 opacity-0"
        >
          <DisclosurePanel class="px-6 pb-6 pt-0 text-slate-500 leading-relaxed text-sm">
            {{ faq.answer }}
          </DisclosurePanel>
        </transition>
      </div>
    </Disclosure>
  </div>
</template>
