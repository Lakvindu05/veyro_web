<script setup lang="ts">
import { computed } from 'vue'

import type { ProductCard } from '../../api/types'
import { savePercent } from '../../format'
import PayInThree from '../common/PayInThree.vue'
import PriceTag from '../common/PriceTag.vue'
import ProductImage from '../common/ProductImage.vue'

const props = withDefaults(defineProps<{
  product: ProductCard
  instalments?: number
  eager?: boolean
}>(), { instalments: 3, eager: false })

const save = computed(() => props.product.discount_percent || savePercent(props.product.price, props.product.compare_at_price))
const MAX_DOTS = 5
</script>

<template>
  <article class="group relative flex flex-col">
    <div class="relative aspect-square overflow-hidden rounded-2xl bg-stone-100">
      <ProductImage
        :src="product.image"
        :alt="product.title"
        :eager="eager"
        class="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
        :class="product.hover_image ? 'group-hover:opacity-0' : ''"
      />
      <!-- Second photo on hover (pointer devices only; it's decorative) -->
      <img
        v-if="product.hover_image"
        :src="product.hover_image"
        alt=""
        loading="lazy"
        decoding="async"
        class="absolute inset-0 size-full object-cover opacity-0 transition duration-500 group-hover:opacity-100"
      >

      <div class="absolute left-3 top-3 flex flex-col items-start gap-1.5">
        <span v-if="save" class="rounded-full bg-ember-500 px-2.5 py-1 text-[0.7rem] font-bold text-white">Save {{ save }}%</span>
        <span v-if="product.is_new" class="rounded-full bg-white px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-wider">New</span>
      </div>
      <span
        v-if="!product.in_stock"
        class="absolute inset-x-3 bottom-3 rounded-full bg-white/90 py-1.5 text-center text-xs font-bold uppercase tracking-wider text-stone-600"
      >
        Sold out
      </span>
    </div>

    <div class="mt-3 flex flex-1 flex-col gap-1.5 px-0.5">
      <p v-if="product.category" class="text-xs text-stone-500">{{ product.category }}</p>
      <h3 class="text-[0.95rem] font-semibold leading-snug">
        <!-- The whole card is the link, via the stretched ::after -->
        <RouterLink :to="`/products/${product.slug}`" class="after:absolute after:inset-0 after:rounded-2xl">
          {{ product.title }}
        </RouterLink>
      </h3>
      <PriceTag :price="product.price" :compare-at="product.compare_at_price" />
      <PayInThree :amount="product.price" :instalments="instalments" />

      <ul v-if="product.colours.length" class="mt-1 flex items-center gap-1.5" :aria-label="`${product.colours.length} colours`">
        <li
          v-for="colour in product.colours.slice(0, MAX_DOTS)"
          :key="colour.name"
          class="size-3.5 rounded-full ring-1 ring-stone-300 ring-offset-1"
          :style="{ backgroundColor: colour.hex || '#d6d3d1' }"
          :title="colour.name"
        >
          <span class="sr-only">{{ colour.name }}</span>
        </li>
        <li v-if="product.colours.length > MAX_DOTS" class="text-xs text-stone-500">+{{ product.colours.length - MAX_DOTS }}</li>
      </ul>
    </div>
  </article>
</template>
