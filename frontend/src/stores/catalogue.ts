// Data fetched while pre-rendering, handed to the browser through Pinia's state
// (serialised into the page by vite-ssg), so hydration starts from the same data.

import { defineStore } from 'pinia'
import { ref } from 'vue'

import { getStoreInfo } from '../api/client'
import type { StoreInfo } from '../api/types'

export const useCatalogueStore = defineStore('catalogue', () => {
  // Keyed results of useAsyncData, e.g. "product:runner-low"
  const data = ref<Record<string, unknown>>({})
  const storeInfo = ref<StoreInfo | null>(null)
  const storeInfoError = ref('')
  let storeInfoRequest: Promise<StoreInfo | null> | null = null

  // Categories, delivery zones, pickup points and payment methods; fetched once per visit
  function loadStoreInfo(force = false) {
    if (storeInfo.value && !force) return Promise.resolve(storeInfo.value)
    storeInfoRequest ??= getStoreInfo()
      .then(info => {
        storeInfo.value = info
        storeInfoError.value = ''
        return info
      })
      .catch((error: Error) => {
        // While pre-rendering, leave no error behind: the browser fetches again
        if (!import.meta.env.SSR) storeInfoError.value = error.message
        return null
      })
      .finally(() => {
        storeInfoRequest = null
      })
    return storeInfoRequest
  }

  return { data, storeInfo, storeInfoError, loadStoreInfo }
})
