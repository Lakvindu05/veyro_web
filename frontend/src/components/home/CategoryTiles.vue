<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'

import type { Category } from '../../api/types'
import ProductImage from '../common/ProductImage.vue'
import SectionHeading from '../common/SectionHeading.vue'

defineProps<{ categories: Category[] }>()
</script>

<template>
  <section v-if="categories.length" class="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
    <SectionHeading eyebrow="Explore" title="Shop by category" :link="{ label: 'Shop all', to: '/shop' }" />
    <ul class="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      <li v-for="category in categories" :key="category.slug">
        <RouterLink :to="`/shop/${category.slug}`" class="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-stone-200">
          <ProductImage :src="category.image" :alt="category.label" class="size-full object-cover transition duration-500 group-hover:scale-[1.04]" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />
          <div class="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
            <span class="text-lg font-bold">{{ category.label }}</span>
            <ArrowUpRight class="size-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
