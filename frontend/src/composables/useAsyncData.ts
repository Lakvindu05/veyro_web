import { computed, onMounted, onServerPrefetch, ref, watch } from 'vue'

import { ApiError } from '../api/client'
import { useCatalogueStore } from '../stores/catalogue'

interface Options {
  // Fetch again in the browser even when the pre-rendered page brought data,
  // so prices and stock are never older than the page load
  refresh?: boolean
}

/**
 * Data for a page that is fetched while pre-rendering (for search engines and a fast
 * first paint) and refreshed in the browser. When the page wasn't pre-rendered (a product
 * added since the last build) it's simply fetched in the browser. `key` must change
 * whenever the data should (e.g. include the route's slug).
 */
export function useAsyncData<T>(key: string | (() => string), fetcher: () => Promise<T>, { refresh = true }: Options = {}) {
  const store = useCatalogueStore()
  const currentKey = computed(() => (typeof key === 'function' ? key() : key))
  const data = computed(() => (store.data[currentKey.value] as T | undefined) ?? null)
  const error = ref('')
  const notFound = ref(false)
  const pending = ref(false)

  async function load() {
    const requestedKey = currentKey.value
    pending.value = true
    try {
      const result = await fetcher()
      store.data[requestedKey] = result
      if (requestedKey === currentKey.value) {
        error.value = ''
        notFound.value = false
      }
    }
    catch (err) {
      // While pre-rendering, a failed fetch leaves the loading state for the browser to fill
      if (import.meta.env.SSR || requestedKey !== currentKey.value) return
      error.value = (err as Error).message
      notFound.value = err instanceof ApiError && err.notFound
    }
    finally {
      if (requestedKey === currentKey.value) pending.value = false
    }
  }

  onServerPrefetch(load)

  onMounted(() => {
    if (!data.value || refresh) load()
    watch(currentKey, () => load())
  })

  // Nothing yet and nothing failed: the page is still loading (the same on the
  // pre-rendered page and in the browser, so hydration matches)
  const loading = computed(() => !data.value && !error.value)

  return { data, error, notFound, pending, loading, reload: load }
}
