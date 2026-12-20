// The cart: SKUs and quantities, kept in the browser (localStorage) so it survives
// a reload. A little display data (title, photo) is saved alongside for the drawer,
// but prices are never stored: they are always quoted by the server.

import { defineStore } from 'pinia'
import { computed, getCurrentScope, ref, watch } from 'vue'

import type { CartLine, QuoteLine } from '../api/types'

const STORAGE_KEY = 'veyro-cart'
export const MAX_QTY = 10

export interface CartItem extends CartLine {
  title: string
  slug: string
  image: string | null
  colour: string | null
  size: string
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const drawerOpen = ref(false)
  // Read from localStorage after the page has hydrated, so the pre-rendered header matches
  const restored = ref(false)
  // The store's own scope: restore() is called from a component, whose watchers stop when it unmounts
  const scope = getCurrentScope()

  const count = computed(() => items.value.reduce((total, item) => total + item.qty, 0))
  const lines = computed<CartLine[]>(() => items.value.map(({ sku, qty }) => ({ sku, qty })))

  function restore() {
    if (import.meta.env.SSR || restored.value) return
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      if (Array.isArray(saved)) {
        items.value = saved
          .filter(item => item && typeof item.sku === 'string' && Number(item.qty) > 0)
          .map(item => ({ ...item, qty: Math.min(Math.floor(Number(item.qty)), MAX_QTY) }))
      }
    }
    catch {}
    restored.value = true

    const persist = () => watch(items, value => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      }
      catch {}
    }, { deep: true })
    if (scope) scope.run(persist)
    else persist()

    // Keep tabs in step: adding a pair in one tab shows in the others
    window.addEventListener('storage', event => {
      if (event.key !== STORAGE_KEY) return
      try {
        items.value = JSON.parse(event.newValue || '[]')
      }
      catch {}
    })
  }

  function add(item: Omit<CartItem, 'qty'>, qty = 1) {
    const existing = items.value.find(line => line.sku === item.sku)
    if (existing) existing.qty = Math.min(existing.qty + qty, MAX_QTY)
    else items.value.push({ ...item, qty: Math.min(qty, MAX_QTY) })
  }

  function setQty(sku: string, qty: number) {
    const line = items.value.find(item => item.sku === sku)
    if (!line) return
    if (qty <= 0) remove(sku)
    else line.qty = Math.min(Math.floor(qty), MAX_QTY)
  }

  function remove(sku: string) {
    items.value = items.value.filter(item => item.sku !== sku)
  }

  function clear() {
    items.value = []
  }

  /** Refresh each item's title, photo, colour and size from the server's quote, so a cart saved
   * before a product was renamed (or with missing details) still shows the right thing. */
  function syncDetails(quoted: QuoteLine[]) {
    for (const line of quoted) {
      const item = items.value.find(entry => entry.sku === line.sku)
      if (!item) continue
      if (item.title !== line.title) item.title = line.title
      if (item.slug !== line.slug) item.slug = line.slug
      if (item.colour !== line.colour) item.colour = line.colour
      if (item.size !== line.size) item.size = line.size
      if (line.image && item.image !== line.image) item.image = line.image
    }
  }

  return { items, drawerOpen, restored, count, lines, restore, add, setQty, remove, clear, syncDetails }
})
