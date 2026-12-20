import { computed, onMounted, onServerPrefetch } from 'vue'

import { useCatalogueStore } from '../stores/catalogue'

/** Categories, delivery zones, pickup points and payment methods, from the server. */
export function useStoreInfo({ refresh = false } = {}) {
  const store = useCatalogueStore()

  onServerPrefetch(() => store.loadStoreInfo())
  onMounted(() => store.loadStoreInfo(refresh))

  return {
    info: computed(() => store.storeInfo),
    error: computed(() => store.storeInfoError),
    instalments: computed(() => store.storeInfo?.instalments || 3),
  }
}
