<script setup lang="ts">
import { Minus, Plus, Trash2 } from 'lucide-vue-next'
import { computed } from 'vue'

import type { QuoteLine } from '../../api/types'
import { formatPrice } from '../../format'
import { type CartItem, MAX_QTY, useCartStore } from '../../stores/cart'
import ProductImage from '../common/ProductImage.vue'

const props = defineProps<{
  item: CartItem
  // The server's price for this line; absent while quoting
  line?: QuoteLine
}>()

const emit = defineEmits<{ navigate: [] }>()
const cart = useCartStore()

const maxQty = computed(() => Math.min(MAX_QTY, props.line ? Math.max(props.line.available, 1) : MAX_QTY))
const shortOfStock = computed(() => props.line && props.line.available < props.item.qty)
</script>

<template>
  <li class="flex gap-4 py-5">
    <RouterLink :to="`/products/${item.slug}`" class="w-24 shrink-0" @click="emit('navigate')">
      <ProductImage :src="line?.image ?? item.image" :alt="item.title" class="aspect-square w-full rounded-xl object-cover" />
    </RouterLink>

    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <RouterLink :to="`/products/${item.slug}`" class="font-semibold leading-snug hover:underline" @click="emit('navigate')">
            {{ line?.title || item.title }}
          </RouterLink>
          <p class="mt-0.5 text-sm text-stone-600">
            <template v-if="line?.colour || item.colour">{{ line?.colour || item.colour }} · </template>Size {{ line?.size || item.size }}
          </p>
        </div>
        <p class="shrink-0 font-semibold">
          <template v-if="line">{{ formatPrice(line.amount) }}</template>
          <span v-else class="inline-block h-4 w-16 animate-pulse rounded bg-stone-200" aria-label="Updating price" />
        </p>
      </div>

      <p v-if="line && line.available === 0" class="mt-2 text-sm font-semibold text-ember-600">Sold out: please remove this item</p>
      <p v-else-if="shortOfStock" class="mt-2 text-sm font-semibold text-ember-600">Only {{ line!.available }} left in this size</p>

      <div class="mt-auto flex items-center justify-between pt-3">
        <div class="flex items-center rounded-full border border-stone-300">
          <button
            type="button"
            class="flex size-10 items-center justify-center rounded-full hover:bg-stone-100 disabled:opacity-40"
            :disabled="item.qty <= 1"
            @click="cart.setQty(item.sku, item.qty - 1)"
          >
            <span class="sr-only">Decrease quantity of {{ item.title }}</span>
            <Minus class="size-3.5" aria-hidden="true" />
          </button>
          <span class="w-7 text-center text-sm font-semibold" aria-live="polite">
            <span class="sr-only">Quantity </span>{{ item.qty }}
          </span>
          <button
            type="button"
            class="flex size-10 items-center justify-center rounded-full hover:bg-stone-100 disabled:opacity-40"
            :disabled="item.qty >= maxQty"
            @click="cart.setQty(item.sku, item.qty + 1)"
          >
            <span class="sr-only">Increase quantity of {{ item.title }}</span>
            <Plus class="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <button type="button" class="flex min-h-10 items-center gap-1.5 pl-2 text-sm text-stone-600 hover:text-ink" @click="cart.remove(item.sku)">
          <Trash2 class="size-4" aria-hidden="true" />
          Remove<span class="sr-only"> {{ item.title }}</span>
        </button>
      </div>
    </div>
  </li>
</template>
