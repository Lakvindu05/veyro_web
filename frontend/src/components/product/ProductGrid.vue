<script setup lang="ts">
import type { ProductCard as Card } from '../../api/types'
import ProductCard from './ProductCard.vue'

withDefaults(defineProps<{
  products: Card[] | null | undefined
  loading?: boolean
  instalments?: number
  // Number of placeholder cards while loading
  skeletons?: number
  columns?: 'shop' | 'wide'
}>(), { loading: false, instalments: 3, skeletons: 4, columns: 'wide' })
</script>

<template>
  <div
    class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6"
    :class="columns === 'wide' ? 'md:grid-cols-3 lg:grid-cols-4' : 'md:grid-cols-3'"
    :aria-busy="loading"
  >
    <template v-if="loading && !products?.length">
      <div v-for="n in skeletons" :key="n" class="animate-pulse" aria-hidden="true">
        <div class="aspect-square rounded-2xl bg-stone-200/70" />
        <div class="mt-4 h-3 w-1/3 rounded bg-stone-200/70" />
        <div class="mt-2.5 h-4 w-3/4 rounded bg-stone-200/70" />
        <div class="mt-2.5 h-4 w-1/3 rounded bg-stone-200/70" />
      </div>
      <span class="sr-only">Loading products</span>
    </template>
    <ProductCard
      v-for="(product, index) in products ?? []"
      v-else
      :key="product.slug"
      :product="product"
      :instalments="instalments"
      :eager="index < 2"
    />
  </div>
</template>
