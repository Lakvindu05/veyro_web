<script setup lang="ts">
import { CreditCard, RefreshCcw, Ruler, Truck } from 'lucide-vue-next'

import { usps } from '../../content'

const icons = { truck: Truck, card: CreditCard, refresh: RefreshCcw, ruler: Ruler }
</script>

<template>
  <section aria-label="Why shop with us" class="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-20 lg:px-8">
    <ul class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <li v-for="usp in usps" :key="usp.title" class="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
        <component :is="icons[usp.icon]" class="size-5 text-ember-500 sm:size-6" aria-hidden="true" />
        <h3 class="mt-3 text-sm font-bold leading-snug sm:mt-4 sm:text-base">{{ usp.title }}</h3>
        <p class="mt-1 text-[0.8rem] leading-relaxed text-stone-600 sm:mt-1.5 sm:text-sm">{{ usp.text }}</p>
      </li>
    </ul>
  </section>
</template>
