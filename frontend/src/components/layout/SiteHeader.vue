<script setup lang="ts">
import { LayoutDashboard, Menu, Search, ShoppingBag, X } from 'lucide-vue-next'
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { navLinks } from '../../site'
import { useCartStore } from '../../stores/cart'
import AnnouncementBar from './AnnouncementBar.vue'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()

const menuOpen = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

// Staff logged in to Frappe get a shortcut to the desk. Read from Frappe's login cookies after
// mounting, so the pre-rendered page is the same for everyone
const DESK_URL = '/desk/store-dashboard'
const staffLoggedIn = ref(false)

function cookie(name: string) {
  const value = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))?.[1]
  return value ? decodeURIComponent(value) : ''
}

onMounted(() => {
  const user = cookie('user_id')
  staffLoggedIn.value = Boolean(user) && user !== 'Guest' && cookie('system_user') === 'yes'
})

// A nav link is "current" when its path and its query (e.g. gender=Men) match the page
function isCurrent(to: string) {
  const [path, query = ''] = to.split('?')
  if (route.path !== path) return false
  const wanted = new URLSearchParams(query)
  const keys = ['gender', 'sort']
  return keys.every(key => (wanted.get(key) ?? '') === String(route.query[key] ?? ''))
}

async function toggleSearch() {
  searchOpen.value = !searchOpen.value
  menuOpen.value = false
  if (searchOpen.value) {
    searchQuery.value = typeof route.query.q === 'string' ? route.query.q : ''
    await nextTick()
    searchInput.value?.focus()
  }
}

function submitSearch() {
  const q = searchQuery.value.trim()
  searchOpen.value = false
  router.push({ path: '/shop', query: q ? { q } : {} })
}

watch(() => route.fullPath, () => {
  menuOpen.value = false
})
</script>

<template>
  <!-- -top-9 = the announcement bar's height: it scrolls away and the navigation row sticks -->
  <header class="sticky -top-9 z-50">
    <AnnouncementBar />

    <div class="border-b border-stone-200 bg-paper/95 backdrop-blur">
      <div class="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:grid-cols-[auto_1fr_auto] lg:px-8">
        <button
          type="button"
          class="-ml-2.5 justify-self-start rounded-full p-2.5 hover:bg-stone-100 lg:hidden"
          aria-controls="mobile-menu"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen; searchOpen = false"
        >
          <span class="sr-only">{{ menuOpen ? 'Close menu' : 'Open menu' }}</span>
          <X v-if="menuOpen" class="size-6" aria-hidden="true" />
          <Menu v-else class="size-6" aria-hidden="true" />
        </button>

        <RouterLink to="/" class="py-2.5 text-[1.5rem] font-extrabold leading-none tracking-[0.28em] min-[400px]:text-[1.65rem] lg:mr-6" aria-label="Veyro home">
          VEYRO
        </RouterLink>

        <nav aria-label="Main navigation" class="hidden items-center justify-center gap-8 lg:flex">
          <RouterLink
            v-for="link in navLinks"
            :key="link.label"
            :to="link.to"
            class="text-sm font-semibold text-ink-soft transition hover:text-ember-600"
            :class="{ 'text-ember-600 underline decoration-2 underline-offset-[10px]': isCurrent(link.to) }"
            :aria-current="isCurrent(link.to) ? 'page' : undefined"
          >
            {{ link.label }}
          </RouterLink>
        </nav>

        <div class="flex items-center justify-self-end gap-1">
          <!-- A plain link: the desk is outside this site's router -->
          <a
            v-if="staffLoggedIn"
            :href="DESK_URL"
            class="mr-1 hidden items-center gap-1.5 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold hover:border-ink sm:flex"
            title="Open the store dashboard"
          >
            <LayoutDashboard class="size-3.5" aria-hidden="true" />
            Desk
          </a>
          <button
            type="button"
            class="rounded-full p-2.5 hover:bg-stone-100"
            aria-controls="site-search"
            :aria-expanded="searchOpen"
            @click="toggleSearch"
          >
            <span class="sr-only">Search</span>
            <Search class="size-[1.35rem]" aria-hidden="true" />
          </button>
          <button type="button" class="relative -mr-2.5 rounded-full p-2.5 hover:bg-stone-100" @click="cart.drawerOpen = true">
            <span class="sr-only">Cart, {{ cart.count }} {{ cart.count === 1 ? 'item' : 'items' }}</span>
            <ShoppingBag class="size-[1.35rem]" aria-hidden="true" />
            <span
              v-if="cart.count"
              class="absolute right-1 top-1 flex size-[1.1rem] items-center justify-center rounded-full bg-ember-500 text-[0.65rem] font-bold text-white"
              aria-hidden="true"
            >
              {{ cart.count > 9 ? '9+' : cart.count }}
            </span>
          </button>
        </div>
      </div>

      <form
        v-if="searchOpen"
        id="site-search"
        role="search"
        class="border-t border-stone-200 px-4 py-4 sm:px-6"
        @submit.prevent="submitSearch"
        @keydown.esc="searchOpen = false"
      >
        <div class="mx-auto flex max-w-2xl items-center gap-2">
          <label for="site-search-input" class="sr-only">Search shoes</label>
          <input
            id="site-search-input"
            ref="searchInput"
            v-model="searchQuery"
            type="search"
            placeholder="Search shoes, e.g. sneakers"
            class="field rounded-full! px-5!"
            autocomplete="off"
          >
          <button type="submit" class="btn bg-ink text-white hover:bg-ink-soft">Search</button>
        </div>
      </form>

      <nav
        v-if="menuOpen"
        id="mobile-menu"
        aria-label="Mobile navigation"
        class="h-[calc(100dvh-6.25rem)] overflow-y-auto border-t border-stone-200 px-4 pb-10 pt-4 sm:px-6 lg:hidden"
      >
        <RouterLink
          v-for="link in navLinks"
          :key="link.label"
          :to="link.to"
          class="block border-b border-stone-200 py-4 text-2xl font-bold tracking-tight"
        >
          {{ link.label }}
        </RouterLink>
        <div class="mt-8 space-y-3 text-sm text-stone-600">
          <RouterLink to="/delivery-returns" class="block">Delivery & Returns</RouterLink>
          <RouterLink to="/contact" class="block">Contact Us</RouterLink>
          <a v-if="staffLoggedIn" :href="DESK_URL" class="block">Store desk</a>
        </div>
      </nav>
    </div>
  </header>
</template>
