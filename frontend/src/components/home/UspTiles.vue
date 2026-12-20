<script setup lang="ts">
import { CreditCard, RefreshCcw, Ruler, Truck } from 'lucide-vue-next'

import { usps } from '../../content'

const icons = { truck: Truck, card: CreditCard, refresh: RefreshCcw, ruler: Ruler }
</script>

<template>
  <section aria-label="Why shop with us" class="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
    <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="usp in usps" :key="usp.title" class="rounded-2xl border border-stone-200 bg-white p-6">
        <component :is="icons[usp.icon]" class="size-6 text-ember-500" aria-hidden="true" />
        <h3 class="mt-4 font-bold">{{ usp.title }}</h3>
        <p class="mt-1.5 text-sm leading-relaxed text-stone-600">{{ usp.text }}</p>
      </li>
    </ul>
  </section>
</template>
