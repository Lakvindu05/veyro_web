<script setup lang="ts">
import { CircleAlert, CircleCheck, Clock } from 'lucide-vue-next'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { getOrderStatus } from '../api/client'
import type { OrderStatus } from '../api/types'
import ProductImage from '../components/common/ProductImage.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { formatPrice } from '../format'
import { useCartStore } from '../stores/cart'

// The provider's confirmation can reach the shop a few seconds after the customer arrives,
// so the status is checked a few times before showing "pending"
const POLL_ATTEMPTS = 8
const POLL_INTERVAL = 2500

const cart = useCartStore()

const status = ref<OrderStatus | null>(null)
const error = ref('')
const cancelled = ref(false)
const missing = ref(false)
const checking = ref(true)
let timer: ReturnType<typeof setTimeout> | undefined

type State = 'loading' | 'paid' | 'pending' | 'failed' | 'error'

const PAID_STATUSES = ['Paid', 'Processing', 'Shipped', 'Ready for Pickup', 'Completed']

const state = computed<State>(() => {
  if (missing.value) return 'error'
  const s = status.value
  if (s && (s.payment_status === 'Paid' || PAID_STATUSES.includes(s.status))) return 'paid'
  if (s && (s.payment_status === 'Failed' || s.status === 'Cancelled')) return 'failed'
  if (cancelled.value && (!s || s.payment_status !== 'Pending')) return 'failed'
  if (!s && error.value) return 'error'
  if (checking.value) return 'loading'
  return 'pending'
})

async function check(order: string, token: string, attempt = 1) {
  try {
    status.value = await getOrderStatus(order, token)
    error.value = ''
  }
  catch (err) {
    error.value = (err as Error).message
  }

  const settled = state.value === 'paid' || (status.value?.payment_status === 'Failed') || status.value?.status === 'Cancelled'
  if (state.value === 'paid') cart.clear()

  if (!settled && !cancelled.value && attempt < POLL_ATTEMPTS)
    timer = setTimeout(() => check(order, token, attempt + 1), POLL_INTERVAL)
  else
    checking.value = false
}

// Read the query string in the browser: the pre-rendered page has none
onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  const order = params.get('order')
  const token = params.get('token')
  cancelled.value = params.get('cancelled') === '1'
  if (!order || !token) {
    missing.value = true
    checking.value = false
    return
  }
  // Wait for the saved cart before clearing it on a paid order
  cart.restore()
  check(order, token)
})

onBeforeUnmount(() => clearTimeout(timer))

const headline = computed(() => ({
  loading: 'Confirming your payment…',
  paid: 'Thank you, your order is confirmed',
  pending: 'We’re waiting for your payment',
  failed: 'Your payment didn’t go through',
  error: 'We couldn’t find that order',
}[state.value]))

usePageMeta({ title: 'Order status', description: 'Your Veyro order.', noindex: true })
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-16 sm:px-6">
    <div class="text-center" aria-live="polite">
      <div class="mx-auto flex size-16 items-center justify-center rounded-full" :class="{
        'bg-stone-100': state === 'loading' || state === 'pending',
        'bg-moss-600 text-white': state === 'paid',
        'bg-ember-50 text-ember-600': state === 'failed' || state === 'error',
      }">
        <span v-if="state === 'loading'" class="size-7 animate-spin rounded-full border-2 border-stone-300 border-t-ink" aria-hidden="true" />
        <CircleCheck v-else-if="state === 'paid'" class="size-8" aria-hidden="true" />
        <Clock v-else-if="state === 'pending'" class="size-8" aria-hidden="true" />
        <CircleAlert v-else class="size-8" aria-hidden="true" />
      </div>
      <h1 class="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">{{ headline }}</h1>

      <p v-if="status" class="mt-3 text-stone-600">Order <strong class="text-ink">{{ status.order }}</strong></p>

      <p v-if="state === 'paid'" class="mx-auto mt-4 max-w-md text-stone-600">
        We’ve emailed your confirmation.
        {{ status?.fulfilment === 'Pickup' ? 'We’ll let you know when your order is ready to collect.' : 'We’ll let you know when it’s on its way.' }}
      </p>
      <p v-else-if="state === 'pending'" class="mx-auto mt-4 max-w-md text-stone-600">
        {{ status?.payment_method || 'The provider' }} hasn’t confirmed your payment yet. This page will update if you refresh it in a minute.
        Your pairs are held for a short while; if the payment isn’t completed, the order is cancelled automatically.
      </p>
      <p v-else-if="state === 'failed'" class="mx-auto mt-4 max-w-md text-stone-600">
        Nothing has been charged for this order. Your cart is still saved, so you can try again or choose the other payment option.
      </p>
      <p v-else-if="state === 'error'" class="mx-auto mt-4 max-w-md text-stone-600">
        {{ missing ? 'This link is missing its order details.' : error }} If you’ve paid, please contact us with your mobile number and we’ll sort it out.
      </p>

      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <RouterLink v-if="state === 'failed'" to="/checkout" class="btn bg-ink text-white hover:bg-ink-soft">Try again</RouterLink>
        <RouterLink v-if="state === 'error' || state === 'pending'" to="/contact" class="btn border border-stone-300 hover:border-ink">Contact us</RouterLink>
        <RouterLink to="/shop" class="btn" :class="state === 'paid' ? 'bg-ink text-white hover:bg-ink-soft' : 'border border-stone-300 hover:border-ink'">
          Continue shopping
        </RouterLink>
      </div>
    </div>

    <section v-if="status?.items.length" class="mt-14 rounded-2xl border border-stone-200 bg-white p-6" aria-label="Order summary">
      <h2 class="text-lg font-bold">Order summary</h2>
      <ul class="mt-3 divide-y divide-stone-200">
        <li v-for="(item, index) in status.items" :key="index" class="flex gap-3 py-3 text-sm">
          <ProductImage :src="item.image" :alt="item.title" class="size-14 shrink-0 rounded-lg object-cover" />
          <div class="flex-1">
            <p class="font-semibold">{{ item.title }}</p>
            <p class="text-stone-600">{{ item.colour ? `${item.colour} · ` : '' }}Size {{ item.size }} · Qty {{ item.qty }}</p>
          </div>
          <p class="font-semibold">{{ formatPrice(item.amount) }}</p>
        </li>
      </ul>
      <dl class="mt-3 space-y-1.5 border-t border-stone-200 pt-4 text-sm">
        <div v-if="status.subtotal !== undefined" class="flex justify-between">
          <dt class="text-stone-600">Subtotal</dt>
          <dd>{{ formatPrice(status.subtotal) }}</dd>
        </div>
        <div class="flex justify-between">
          <dt class="text-stone-600">{{ status.fulfilment === 'Pickup' ? 'Store pickup' : 'Delivery' }}</dt>
          <dd>{{ status.fulfilment === 'Pickup' || !status.delivery_charge ? 'Free' : formatPrice(status.delivery_charge) }}</dd>
        </div>
        <div class="flex justify-between">
          <dt class="text-stone-600">Payment</dt>
          <dd>{{ status.payment_method }}</dd>
        </div>
        <div class="flex justify-between text-base font-bold">
          <dt>Total</dt>
          <dd>{{ formatPrice(status.grand_total) }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>
