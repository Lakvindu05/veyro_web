import { type Ref, ref, watch } from 'vue'

import { getQuote } from '../api/client'
import type { Fulfilment, Quote } from '../api/types'
import { useCartStore } from '../stores/cart'

/**
 * The cart priced by the server: lines, delivery and totals. Re-quoted whenever the cart,
 * the fulfilment method or the delivery zone changes, so the browser never does the sums.
 * Only runs while `active` is true (e.g. the drawer is open).
 */
export function useQuote(options: {
  fulfilment?: Ref<Fulfilment>
  deliveryZone?: Ref<string>
  active?: Ref<boolean>
} = {}) {
  const cart = useCartStore()
  const quote = ref<Quote | null>(null)
  const error = ref('')
  const loading = ref(false)
  let requestId = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  async function refresh() {
    if (import.meta.env.SSR) return
    if (!cart.items.length) {
      quote.value = null
      error.value = ''
      return
    }

    const id = ++requestId
    loading.value = true
    try {
      const fulfilment = options.fulfilment?.value ?? 'Pickup'
      const zone = fulfilment === 'Delivery' ? options.deliveryZone?.value || undefined : undefined
      const result = await getQuote(cart.lines, fulfilment, zone)
      if (id !== requestId) return
      quote.value = result
      cart.syncDetails(result.lines)
      error.value = ''
    }
    catch (err) {
      if (id !== requestId) return
      error.value = (err as Error).message
    }
    finally {
      if (id === requestId) loading.value = false
    }
  }

  // Wait for quantity clicks to settle before asking the server
  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(refresh, 250)
  }

  watch(
    () => [cart.restored, JSON.stringify(cart.lines), options.fulfilment?.value, options.deliveryZone?.value, options.active?.value ?? true],
    () => {
      if (cart.restored && (options.active?.value ?? true)) schedule()
    },
    { immediate: true },
  )

  // The quote's line for a SKU, for its price and how many are left
  function lineFor(sku: string) {
    return quote.value?.lines.find(line => line.sku === sku)
  }

  return { quote, error, loading, refresh, lineFor }
}
