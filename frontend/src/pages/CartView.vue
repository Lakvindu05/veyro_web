<script setup lang="ts">
import { ShoppingBag } from 'lucide-vue-next'

import CartLineItem from '../components/cart/CartLineItem.vue'
import PayInThree from '../components/common/PayInThree.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { useQuote } from '../composables/useQuote'
import { useStoreInfo } from '../composables/useStoreInfo'
import { formatPrice } from '../format'
import { useCartStore } from '../stores/cart'

const cart = useCartStore()
const { quote, error, loading, lineFor, refresh } = useQuote()
const { instalments } = useStoreInfo()

usePageMeta({ title: 'Your cart', description: 'Your Veyro shopping cart.', noindex: true })
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
    <h1 class="text-4xl font-extrabold tracking-tight">Your cart</h1>

    <!-- Until the saved cart is read, show nothing rather than "empty" -->
    <div v-if="!cart.restored" class="mt-10 h-40 animate-pulse rounded-2xl bg-stone-200/60" aria-busy="true" />

    <div v-else-if="!cart.items.length" class="mt-10 flex flex-col items-center rounded-2xl border border-stone-200 bg-white px-6 py-20 text-center">
      <ShoppingBag class="size-10 text-stone-300" aria-hidden="true" />
      <p class="mt-4 text-lg font-semibold">Your cart is empty</p>
      <RouterLink to="/shop" class="btn mt-6 bg-ink text-white hover:bg-ink-soft">Shop all</RouterLink>
    </div>

    <div v-else class="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
      <ul class="divide-y divide-stone-200 border-y border-stone-200" aria-label="Cart items">
        <CartLineItem v-for="item in cart.items" :key="item.sku" :item="item" :line="lineFor(item.sku)" />
      </ul>

      <aside class="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-32" aria-label="Order summary">
        <h2 class="text-lg font-bold">Summary</h2>
        <div v-if="error" class="mt-4 text-sm text-ember-600" role="alert">
          {{ error }}
          <button type="button" class="ml-1 font-semibold underline" @click="refresh">Try again</button>
        </div>
        <ul v-if="quote?.errors.length" class="mt-4 space-y-1 text-sm text-ember-600" role="alert">
          <li v-for="message in quote.errors" :key="message">{{ message }}</li>
        </ul>
        <dl class="mt-4 space-y-2 text-sm">
          <div class="flex justify-between">
            <dt>Subtotal</dt>
            <dd class="font-semibold">{{ quote ? formatPrice(quote.subtotal) : '…' }}</dd>
          </div>
          <div class="flex justify-between text-stone-600">
            <dt>Delivery</dt>
            <dd>At checkout</dd>
          </div>
        </dl>
        <PayInThree v-if="quote" class="mt-4" :amount="quote.subtotal" :instalments="instalments" />
        <RouterLink
          to="/checkout"
          class="btn mt-6 w-full bg-ink text-white hover:bg-ink-soft"
          :class="{ 'pointer-events-none opacity-50': loading && !quote }"
        >
          Checkout
        </RouterLink>
        <RouterLink to="/shop" class="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold underline underline-offset-4">Continue shopping</RouterLink>
      </aside>
    </div>
  </div>
</template>
