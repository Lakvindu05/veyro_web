<script setup lang="ts">
import { ChevronDown, Lock, ShoppingBag, Store, Truck } from 'lucide-vue-next'
import { computed, onMounted, reactive, ref, watch } from 'vue'

import { trackCheckoutStarted, trackOrderPlaced } from '../analytics'
import { placeOrder } from '../api/client'
import type { Fulfilment, PaymentMethod } from '../api/types'
import ProductImage from '../components/common/ProductImage.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { useQuote } from '../composables/useQuote'
import { useStoreInfo } from '../composables/useStoreInfo'
import { formatPrice } from '../format'
import { useCartStore } from '../stores/cart'

const cart = useCartStore()
// Fresh delivery charges and pickup points every time someone checks out
const { info, error: infoError } = useStoreInfo({ refresh: true })

const fulfilment = ref<Fulfilment>('Delivery')
const deliveryZone = ref('')
const pickupLocation = ref('')
const paymentMethod = ref<PaymentMethod | ''>('')

const form = reactive({
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  city: '',
  district: '',
  postal_code: '',
  notes: '',
})

const { quote, error: quoteError, loading: quoting, lineFor } = useQuote({ fulfilment, deliveryZone })

const zones = computed(() => info.value?.delivery_zones ?? [])
const locations = computed(() => info.value?.pickup_locations ?? [])
const methods = computed<PaymentMethod[]>(() => info.value?.payment_methods ?? [])
const instalments = computed(() => info.value?.instalments || 3)
// The chosen zone's districts: when it lists any, the district is picked from them
const zoneDistricts = computed(() => zones.value.find(zone => zone.name === deliveryZone.value)?.districts ?? [])
watch(deliveryZone, () => {
  if (zoneDistricts.value.length && !zoneDistricts.value.includes(form.district)) form.district = ''
})

// Pick the only option when there's just one
watch(info, value => {
  if (!value) return
  if (!value.delivery_zones.length && value.pickup_locations.length) fulfilment.value = 'Pickup'
  if (value.pickup_locations.length === 1) pickupLocation.value = value.pickup_locations[0]!.name
  if (value.payment_methods.length === 1) paymentMethod.value = value.payment_methods[0]!
}, { immediate: true })

onMounted(() => {
  // Wait for the saved cart before counting a checkout
  watch(() => cart.restored, restored => {
    if (restored && cart.items.length) trackCheckoutStarted()
  }, { immediate: true })
})

const submitting = ref(false)
const submitError = ref('')

const canPlace = computed(() => Boolean(
  quote.value
  && !quote.value.errors.length
  && !quoting.value
  && paymentMethod.value
  && (fulfilment.value === 'Pickup' ? pickupLocation.value : deliveryZone.value),
))

// The button stays enabled: tapping it lets the browser jump to the first missing field
// (all required fields are marked `required`), and anything else is explained in words
async function submit() {
  if (submitting.value) return
  if (!quote.value || quoting.value) {
    submitError.value = 'Just a moment: we’re still working out your total. Please try again.'
    return
  }
  if (quote.value.errors.length) {
    submitError.value = 'Please sort out the items marked in your order first.'
    return
  }
  if (!canPlace.value || !paymentMethod.value) {
    submitError.value = 'Please fill in the details above.'
    return
  }
  submitting.value = true
  submitError.value = ''
  try {
    const delivery = fulfilment.value === 'Delivery'
    const result = await placeOrder(cart.lines, fulfilment.value, paymentMethod.value, {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim() || undefined,
      ...(delivery
        ? {
            delivery_zone: deliveryZone.value,
            address_line1: form.address_line1.trim(),
            address_line2: form.address_line2.trim() || undefined,
            city: form.city.trim(),
            district: form.district.trim() || undefined,
            postal_code: form.postal_code.trim() || undefined,
          }
        : { pickup_location: pickupLocation.value }),
    })
    trackOrderPlaced(result.order)
    // On to Koko or Mintpay; they send the customer back to /checkout/complete
    window.location.href = result.redirect_url
  }
  catch (err) {
    submitError.value = (err as Error).message
    submitting.value = false
  }
}

usePageMeta({ title: 'Checkout', description: 'Complete your Veyro order.', noindex: true })
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
    <h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">Checkout</h1>

    <div v-if="!cart.restored" class="mt-10 h-40 animate-pulse rounded-2xl bg-stone-200/60" aria-busy="true" />

    <div v-else-if="!cart.items.length" class="mt-10 rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center">
      <p class="text-lg font-semibold">Your cart is empty</p>
      <RouterLink to="/shop" class="btn mt-6 bg-ink text-white hover:bg-ink-soft">Shop all</RouterLink>
    </div>

    <form v-else class="mt-6 grid gap-10 sm:mt-10 lg:grid-cols-[1fr_24rem]" @submit.prevent="submit">
      <div class="space-y-10">
        <!-- Phones: what's being bought and the total, before the long form -->
        <details class="group rounded-2xl border border-stone-200 bg-white lg:hidden">
          <summary class="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            <span class="flex items-center gap-2">
              <ShoppingBag class="size-4" aria-hidden="true" />
              <span class="group-open:hidden">Show order summary</span>
              <span class="hidden group-open:inline">Hide order summary</span>
              <ChevronDown class="size-4 transition group-open:rotate-180" aria-hidden="true" />
            </span>
            <span>{{ quote ? formatPrice(quote.grand_total) : '…' }}</span>
          </summary>
          <ul class="divide-y divide-stone-200 border-t border-stone-200 px-4">
            <li v-for="item in cart.items" :key="item.sku" class="flex gap-3 py-3 text-sm">
              <ProductImage :src="item.image" :alt="item.title" class="size-12 shrink-0 rounded-lg object-cover" />
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold">{{ item.title }}</p>
                <p class="text-stone-600">{{ item.colour ? `${item.colour} · ` : '' }}Size {{ item.size }} · Qty {{ item.qty }}</p>
              </div>
              <p class="font-semibold">{{ lineFor(item.sku) ? formatPrice(lineFor(item.sku)!.amount) : '…' }}</p>
            </li>
          </ul>
        </details>

        <p v-if="infoError && !info" class="rounded-xl bg-ember-50 p-4 text-sm text-ember-600" role="alert">
          We couldn’t load delivery and payment options. {{ infoError }}
        </p>

        <!-- Contact -->
        <fieldset>
          <legend class="text-xl font-bold">Contact details</legend>
          <div class="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4">
            <label class="block">
              <span class="mb-1.5 block text-sm font-semibold">First name</span>
              <input v-model="form.first_name" class="field" required autocomplete="given-name" autocapitalize="words" maxlength="80">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-semibold">Last name</span>
              <input v-model="form.last_name" class="field" required autocomplete="family-name" autocapitalize="words" maxlength="80">
            </label>
            <label class="col-span-2 block sm:col-span-1">
              <span class="mb-1.5 block text-sm font-semibold">Email</span>
              <input v-model="form.email" class="field" type="email" required autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="140">
              <span class="mt-1 block text-xs text-stone-500">For your order confirmation.</span>
            </label>
            <label class="col-span-2 block sm:col-span-1">
              <span class="mb-1.5 block text-sm font-semibold">Mobile number</span>
              <input
                v-model="form.phone"
                class="field"
                type="tel"
                required
                autocomplete="tel"
                placeholder="07X XXX XXXX"
                pattern="[+0-9 ()-]{9,20}"
                maxlength="20"
              >
              <span class="mt-1 block text-xs text-stone-500">Koko and Mintpay use it to verify you.</span>
            </label>
          </div>
        </fieldset>

        <!-- Delivery or pickup -->
        <fieldset>
          <legend class="text-xl font-bold">Delivery or pickup</legend>
          <div class="mt-5 grid grid-cols-2 gap-3">
            <label
              class="flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember-500"
              :class="fulfilment === 'Delivery' ? 'border-ink ring-1 ring-ink' : 'border-stone-200'"
            >
              <input v-model="fulfilment" type="radio" value="Delivery" class="sr-only" :disabled="info ? !zones.length : false">
              <Truck class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>
                <span class="block font-semibold">Island-wide delivery</span>
                <span class="text-sm text-stone-600">By courier to your door</span>
              </span>
            </label>
            <label
              class="flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember-500"
              :class="fulfilment === 'Pickup' ? 'border-ink ring-1 ring-ink' : 'border-stone-200'"
            >
              <input v-model="fulfilment" type="radio" value="Pickup" class="sr-only" :disabled="info ? !locations.length : false">
              <Store class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>
                <span class="block font-semibold">Store pickup</span>
                <span class="text-sm text-stone-600">Free</span>
              </span>
            </label>
          </div>

          <div v-if="fulfilment === 'Delivery'" class="mt-6 grid gap-4 sm:grid-cols-2">
            <label class="block sm:col-span-2">
              <span class="mb-1.5 block text-sm font-semibold">Delivery zone</span>
              <select v-model="deliveryZone" class="field" required>
                <option value="" disabled>Choose your area</option>
                <option v-for="zone in zones" :key="zone.name" :value="zone.name">
                  {{ zone.label }} · {{ zone.charge ? formatPrice(zone.charge) : 'Free' }}{{ zone.estimated_days ? ` · ${zone.estimated_days}` : '' }}
                </option>
              </select>
            </label>
            <label class="block sm:col-span-2">
              <span class="mb-1.5 block text-sm font-semibold">Address</span>
              <input v-model="form.address_line1" class="field" required autocomplete="address-line1" maxlength="140" placeholder="House number and street">
            </label>
            <label class="block sm:col-span-2">
              <span class="mb-1.5 block text-sm font-semibold">Address line 2 <span class="font-normal text-stone-500">(optional)</span></span>
              <input v-model="form.address_line2" class="field" autocomplete="address-line2" maxlength="140">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-semibold">City</span>
              <input v-model="form.city" class="field" required autocomplete="address-level2" maxlength="80">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-semibold">District</span>
              <select v-if="zoneDistricts.length" v-model="form.district" class="field" required>
                <option value="" disabled>Choose your district</option>
                <option v-for="district in zoneDistricts" :key="district" :value="district">{{ district }}</option>
              </select>
              <input v-else v-model="form.district" class="field" required autocomplete="address-level1" maxlength="80">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-semibold">Postal code <span class="font-normal text-stone-500">(optional)</span></span>
              <input v-model="form.postal_code" class="field" autocomplete="postal-code" inputmode="numeric" maxlength="10">
            </label>
          </div>

          <div v-else class="mt-6 space-y-3">
            <p class="text-sm font-semibold">Collect from</p>
            <label
              v-for="location in locations"
              :key="location.name"
              class="flex cursor-pointer gap-3 rounded-2xl border bg-white p-4"
              :class="pickupLocation === location.name ? 'border-ink ring-1 ring-ink' : 'border-stone-200'"
            >
              <input v-model="pickupLocation" type="radio" name="pickup" :value="location.name" required class="mt-1 accent-ink">
              <span class="text-sm">
                <span class="block font-semibold">{{ location.label }}</span>
                <span v-if="location.address" class="block whitespace-pre-line text-stone-600">{{ location.address }}</span>
                <span v-if="location.opening_hours" class="block text-stone-600">{{ location.opening_hours }}</span>
              </span>
            </label>
            <p v-if="info && !locations.length" class="text-sm text-stone-600">Store pickup isn’t available right now.</p>
          </div>
        </fieldset>

        <!-- Payment -->
        <fieldset>
          <legend class="text-xl font-bold">Payment</legend>
          <p class="mt-1 text-sm text-stone-600">Pay in {{ instalments }} interest-free instalments. You’ll finish paying on the provider’s secure page.</p>
          <div class="mt-5 grid gap-3 sm:grid-cols-2">
            <label
              v-for="method in methods"
              :key="method"
              class="flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4"
              :class="paymentMethod === method ? 'border-ink ring-1 ring-ink' : 'border-stone-200'"
            >
              <input v-model="paymentMethod" type="radio" name="payment" :value="method" required class="mt-1 accent-ink">
              <span>
                <span
                  class="inline-block rounded px-1.5 py-0.5 text-xs font-bold tracking-wide text-white"
                  :class="method === 'Koko' ? 'bg-ink' : 'bg-moss-600'"
                >{{ method.toUpperCase() }}</span>
                <span class="mt-1.5 block text-sm">{{ instalments }} interest-free instalments</span>
                <span v-if="quote" class="block text-sm text-stone-600">
                  {{ instalments }} × {{ formatPrice(quote.instalment_amount) }}, the first one today
                </span>
              </span>
            </label>
          </div>
          <p v-if="info && !methods.length" class="mt-3 text-sm text-ember-600">Online payment isn’t available right now. Please try again later.</p>
        </fieldset>

        <label class="block">
          <span class="mb-1.5 block text-sm font-semibold">Order notes <span class="font-normal text-stone-500">(optional)</span></span>
          <textarea v-model="form.notes" class="field" rows="3" maxlength="500" />
        </label>
      </div>

      <!-- Summary -->
      <aside class="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-32" aria-label="Order summary">
        <h2 class="text-lg font-bold">Your order</h2>
        <ul class="mt-4 divide-y divide-stone-200">
          <li v-for="item in cart.items" :key="item.sku" class="flex gap-3 py-3 text-sm">
            <ProductImage :src="item.image" :alt="item.title" class="size-14 shrink-0 rounded-lg object-cover" />
            <div class="min-w-0 flex-1">
              <p class="font-semibold leading-snug">{{ item.title }}</p>
              <p class="text-stone-600">{{ item.colour ? `${item.colour} · ` : '' }}Size {{ item.size }} · Qty {{ item.qty }}</p>
            </div>
            <p class="font-semibold">
              {{ lineFor(item.sku) ? formatPrice(lineFor(item.sku)!.amount) : '…' }}
            </p>
          </li>
        </ul>

        <ul v-if="quote?.errors.length" class="mt-3 space-y-1 text-sm text-ember-600" role="alert">
          <li v-for="message in quote.errors" :key="message">{{ message }}</li>
        </ul>
        <p v-if="quoteError" class="mt-3 text-sm text-ember-600" role="alert">{{ quoteError }}</p>

        <dl class="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm" aria-live="polite">
          <div class="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{{ quote ? formatPrice(quote.subtotal) : '…' }}</dd>
          </div>
          <div class="flex justify-between">
            <dt>{{ fulfilment === 'Pickup' ? 'Store pickup' : 'Delivery' }}</dt>
            <dd>
              <template v-if="fulfilment === 'Pickup'">Free</template>
              <template v-else-if="!deliveryZone">Choose a zone</template>
              <template v-else-if="quote">{{ quote.delivery_charge ? formatPrice(quote.delivery_charge) : 'Free' }}</template>
              <template v-else>…</template>
            </dd>
          </div>
          <div class="flex justify-between border-t border-stone-200 pt-3 text-base font-bold">
            <dt>Total</dt>
            <dd>{{ quote ? formatPrice(quote.grand_total) : '…' }}</dd>
          </div>
          <div v-if="quote" class="flex justify-between text-stone-600">
            <dt>Today ({{ paymentMethod || 'Koko or Mintpay' }})</dt>
            <dd class="font-semibold text-ink">{{ formatPrice(quote.instalment_amount) }}</dd>
          </div>
        </dl>

        <p v-if="submitError" class="mt-4 rounded-xl bg-ember-50 p-3 text-sm text-ember-600" role="alert">{{ submitError }}</p>

        <button type="submit" class="btn mt-6 min-h-13 w-full bg-ink text-white hover:bg-ink-soft" :disabled="submitting">
          <Lock class="size-4" aria-hidden="true" />
          {{ submitting ? 'Placing order…' : paymentMethod ? `Pay with ${paymentMethod}` : 'Place order' }}
        </button>
        <p class="mt-3 text-center text-xs text-stone-500">
          By placing your order you agree to our
          <RouterLink to="/delivery-returns" class="underline">delivery & returns</RouterLink> and
          <RouterLink to="/privacy" class="underline">privacy policy</RouterLink>.
        </p>
      </aside>
    </form>
  </div>
</template>
