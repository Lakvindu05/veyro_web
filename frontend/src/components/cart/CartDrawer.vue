<script setup lang="ts">
import { ShoppingBag } from 'lucide-vue-next'
import { computed } from 'vue'

import { formatPrice } from '../../format'
import { useQuote } from '../../composables/useQuote'
import { useCartStore } from '../../stores/cart'
import { useCatalogueStore } from '../../stores/catalogue'
import PayInThree from '../common/PayInThree.vue'
import SlideOver from '../common/SlideOver.vue'
import CartLineItem from './CartLineItem.vue'

const cart = useCartStore()
const open = computed(() => cart.drawerOpen)
const { quote, error, lineFor } = useQuote({ active: open })

const catalogue = useCatalogueStore()
const instalments = computed(() => catalogue.storeInfo?.instalments || 3)

function close() {
  cart.drawerOpen = false
}
</script>

<template>
  <SlideOver :open="cart.drawerOpen" :title="`Your cart (${cart.count})`" @close="close">
    <div v-if="!cart.items.length" class="flex flex-col items-center px-6 py-20 text-center">
      <ShoppingBag class="size-10 text-stone-300" aria-hidden="true" />
      <p class="mt-4 font-semibold">Your cart is empty</p>
      <p class="mt-1 text-sm text-stone-600">Find your next favourite pair.</p>
      <RouterLink to="/shop" class="btn mt-6 bg-ink text-white hover:bg-ink-soft" @click="close">Shop all</RouterLink>
    </div>

    <ul v-else class="divide-y divide-stone-200 px-5" aria-label="Cart items">
      <CartLineItem v-for="item in cart.items" :key="item.sku" :item="item" :line="lineFor(item.sku)" @navigate="close" />
    </ul>

    <template v-if="cart.items.length" #footer>
      <p v-if="error" class="mb-3 text-sm text-ember-600" role="alert">{{ error }}</p>
      <ul v-if="quote?.errors.length" class="mb-3 space-y-1 text-sm text-ember-600" role="alert">
        <li v-for="message in quote.errors" :key="message">{{ message }}</li>
      </ul>
      <div class="flex items-baseline justify-between">
        <span class="font-semibold">Subtotal</span>
        <span class="text-lg font-bold">{{ quote ? formatPrice(quote.subtotal) : '…' }}</span>
      </div>
      <PayInThree v-if="quote" class="mt-1" :amount="quote.subtotal" :instalments="instalments" />
      <p class="mt-1 text-xs text-stone-500">Delivery is calculated at checkout. Store pickup is free.</p>
      <div class="mt-4 grid gap-2">
        <RouterLink to="/checkout" class="btn bg-ink text-white hover:bg-ink-soft" @click="close">Checkout</RouterLink>
        <RouterLink to="/cart" class="btn border border-stone-300 hover:border-ink" @click="close">View cart</RouterLink>
      </div>
    </template>
  </SlideOver>
</template>
