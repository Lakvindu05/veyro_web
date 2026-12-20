<script setup lang="ts">
import { SlidersHorizontal, X } from 'lucide-vue-next'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getProducts } from '../api/client'
import type { ProductCard, ProductList, ProductQuery, SortOption } from '../api/types'
import SlideOver from '../components/common/SlideOver.vue'
import ProductGrid from '../components/product/ProductGrid.vue'
import ShopFilters, { type FilterState } from '../components/shop/ShopFilters.vue'
import { useAsyncData } from '../composables/useAsyncData'
import { usePageMeta } from '../composables/usePageMeta'
import { useStoreInfo } from '../composables/useStoreInfo'
import { formatPrice } from '../format'

const PAGE_LENGTH = 24
const SORTS: { value: SortOption, label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
]

const route = useRoute()
const router = useRouter()
const { info, instalments } = useStoreInfo()

// The pre-rendered page has no query string, so the first render in the browser uses the
// same (unfiltered) results; the filters in the URL apply straight after hydration
const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})

function queryValue(name: string) {
  const value = hydrated.value ? route.query[name] : undefined
  return typeof value === 'string' ? value : ''
}

const categorySlug = computed(() => (typeof route.params.category === 'string' ? route.params.category : ''))
const category = computed(() => info.value?.categories.find(item => item.slug === categorySlug.value) ?? null)

const filters = computed<FilterState>(() => ({
  gender: queryValue('gender'),
  colour: queryValue('colour'),
  size: queryValue('size'),
  min_price: queryValue('min_price'),
  max_price: queryValue('max_price'),
}))
const sort = computed<SortOption>(() => {
  const value = queryValue('sort') as SortOption
  return SORTS.some(option => option.value === value) ? value : 'featured'
})
const search = computed(() => queryValue('q'))

const activeFilters = computed(() => {
  const labels: { key: keyof FilterState | 'q', label: string }[] = []
  const f = filters.value
  if (search.value) labels.push({ key: 'q', label: `“${search.value}”` })
  if (f.gender) labels.push({ key: 'gender', label: f.gender })
  if (f.size) labels.push({ key: 'size', label: `Size ${f.size}` })
  if (f.colour) labels.push({ key: 'colour', label: f.colour })
  if (f.min_price) labels.push({ key: 'min_price', label: `From ${formatPrice(Number(f.min_price))}` })
  if (f.max_price) labels.push({ key: 'max_price', label: `Up to ${formatPrice(Number(f.max_price))}` })
  return labels
})

function buildQuery(page: number): ProductQuery {
  const f = filters.value
  return {
    // The API takes the category's slug or name
    category: categorySlug.value || undefined,
    gender: f.gender || undefined,
    colour: f.colour || undefined,
    size: f.size || undefined,
    min_price: f.min_price ? Number(f.min_price) : undefined,
    max_price: f.max_price ? Number(f.max_price) : undefined,
    q: search.value || undefined,
    sort: sort.value,
    page,
    page_length: PAGE_LENGTH,
  }
}

const listKey = computed(() => `shop:${JSON.stringify([categorySlug.value, filters.value, sort.value, search.value])}`)
const { data, error, loading, pending, reload } = useAsyncData<ProductList>(
  () => listKey.value,
  () => getProducts(buildQuery(1)),
)

// Further pages from "Load more", reset whenever the filters change
const extra = ref<ProductCard[]>([])
const extraPage = ref(1)
const loadingMore = ref(false)
const loadMoreError = ref('')
watch(listKey, () => {
  extra.value = []
  extraPage.value = 1
  loadMoreError.value = ''
})

const items = computed(() => [...(data.value?.items ?? []), ...extra.value])
const total = computed(() => data.value?.total ?? 0)

async function loadMore() {
  const key = listKey.value
  loadingMore.value = true
  loadMoreError.value = ''
  try {
    const next = await getProducts(buildQuery(extraPage.value + 1))
    if (key !== listKey.value) return
    extra.value.push(...next.items)
    extraPage.value += 1
  }
  catch (err) {
    loadMoreError.value = (err as Error).message
  }
  finally {
    loadingMore.value = false
  }
}

function updateQuery(patch: Record<string, string>) {
  const query = { ...route.query }
  for (const [key, value] of Object.entries(patch)) {
    if (value) query[key] = value
    else delete query[key]
  }
  router.replace({ query })
}

function clearAll() {
  router.replace({ query: {} })
}

const filtersOpen = ref(false)

const heading = computed(() => {
  if (category.value) return category.value.label
  if (search.value) return 'Search results'
  if (filters.value.gender) return `${filters.value.gender}’s shoes`.replace('Kids’s', 'Kids’')
  if (sort.value === 'newest') return 'New arrivals'
  return 'Shop all'
})

usePageMeta(() => ({
  title: category.value?.label ?? (categorySlug.value ? 'Shop' : 'Shop all shoes'),
  description: category.value?.description
    || 'Browse Veyro shoes by size, colour and price. Island-wide delivery or free store pickup, and pay in 3 with Koko or Mintpay.',
  image: category.value?.image,
}))
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="-my-2.5 flex flex-wrap items-center text-xs text-stone-500">
      <RouterLink to="/" class="inline-flex min-h-10 items-center hover:text-ink">Home</RouterLink>
      <span class="mx-2" aria-hidden="true">/</span>
      <RouterLink v-if="categorySlug" to="/shop" class="inline-flex min-h-10 items-center hover:text-ink">Shop</RouterLink>
      <span v-else aria-current="page">Shop</span>
      <template v-if="categorySlug">
        <span class="mx-2" aria-hidden="true">/</span>
        <span aria-current="page">{{ category?.label ?? categorySlug }}</span>
      </template>
    </nav>

    <div class="mt-4 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">{{ heading }}</h1>
        <p v-if="category?.description" class="mt-3 max-w-2xl text-stone-600">{{ category.description }}</p>
      </div>
      <p class="text-sm text-stone-600" aria-live="polite">
        <template v-if="data">{{ total }} {{ total === 1 ? 'style' : 'styles' }}</template>
      </p>
    </div>

    <!-- Categories as quick links -->
    <ul v-if="info?.categories.length" class="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <li>
        <RouterLink
          to="/shop"
          class="flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold"
          :class="!categorySlug ? 'border-ink bg-ink text-white' : 'border-stone-300 hover:border-ink'"
        >
          All
        </RouterLink>
      </li>
      <li v-for="item in info.categories" :key="item.slug">
        <RouterLink
          :to="`/shop/${item.slug}`"
          class="flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold"
          :class="item.slug === categorySlug ? 'border-ink bg-ink text-white' : 'border-stone-300 hover:border-ink'"
        >
          {{ item.label }}
        </RouterLink>
      </li>
    </ul>

    <!-- top-16 = the header's navigation row (the announcement bar scrolls away) -->
    <div class="sticky top-16 z-30 -mx-4 mt-6 flex items-center justify-between gap-3 border-y border-stone-200 bg-paper/95 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:mt-8 lg:bg-transparent lg:px-0 lg:py-3 lg:backdrop-blur-none">
      <button
        type="button"
        class="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-stone-300 bg-white px-4 text-sm font-semibold hover:border-ink lg:hidden"
        @click="filtersOpen = true"
      >
        <SlidersHorizontal class="size-4" aria-hidden="true" />
        Filters
        <span v-if="activeFilters.length" class="rounded-full bg-ink px-1.5 text-xs text-white">{{ activeFilters.length }}</span>
      </button>

      <ul v-if="activeFilters.length" class="hidden flex-wrap items-center gap-2 lg:flex" aria-label="Active filters">
        <li v-for="filter in activeFilters" :key="filter.key">
          <button
            type="button"
            class="flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1.5 text-sm hover:bg-stone-200"
            @click="updateQuery({ [filter.key]: '' })"
          >
            {{ filter.label }}
            <X class="size-3.5" aria-hidden="true" />
            <span class="sr-only">Remove filter</span>
          </button>
        </li>
        <li>
          <button type="button" class="text-sm font-semibold underline underline-offset-4" @click="clearAll">Clear all</button>
        </li>
      </ul>
      <span v-else class="hidden lg:block" />

      <label class="flex min-w-0 items-center gap-2 text-sm">
        <span class="text-stone-600 max-sm:sr-only">Sort by</span>
        <select
          class="min-h-11 w-full min-w-0 max-w-[13rem] truncate rounded-full border border-stone-300 bg-white py-2 pl-4 pr-8 text-sm font-semibold"
          :value="sort"
          @change="updateQuery({ sort: ($event.target as HTMLSelectElement).value === 'featured' ? '' : ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="option in SORTS" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>
    </div>

    <!-- Phones and tablets: the active filters as removable chips, one swipeable row -->
    <ul v-if="activeFilters.length" class="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden" aria-label="Active filters">
      <li v-for="filter in activeFilters" :key="filter.key" class="shrink-0">
        <button
          type="button"
          class="flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-stone-100 px-3.5 text-sm"
          @click="updateQuery({ [filter.key]: '' })"
        >
          {{ filter.label }}
          <X class="size-3.5" aria-hidden="true" />
          <span class="sr-only">Remove filter</span>
        </button>
      </li>
      <li class="shrink-0">
        <button type="button" class="min-h-10 whitespace-nowrap px-2 text-sm font-semibold underline underline-offset-4" @click="clearAll">Clear all</button>
      </li>
    </ul>

    <div class="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-[15rem_1fr]">
      <aside class="hidden lg:block" aria-label="Filters">
        <ShopFilters :facets="data?.facets ?? null" :filters="filters" @update="updateQuery" />
      </aside>

      <div>
        <div v-if="error && !data" class="rounded-2xl border border-stone-200 bg-white p-10 text-center" role="alert">
          <p class="font-semibold">We couldn’t load the shoes just now.</p>
          <p class="mt-1 text-sm text-stone-600">{{ error }}</p>
          <button type="button" class="btn mt-5 bg-ink text-white" @click="reload">Try again</button>
        </div>

        <div v-else-if="data && !items.length" class="rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <p class="font-semibold">No shoes match these filters.</p>
          <p class="mt-1 text-sm text-stone-600">Try removing a filter or searching for something else.</p>
          <button v-if="activeFilters.length" type="button" class="btn mt-5 bg-ink text-white" @click="clearAll">Clear filters</button>
        </div>

        <ProductGrid
          v-else
          :products="items"
          :loading="loading"
          :instalments="instalments"
          :skeletons="6"
          columns="shop"
          :class="{ 'opacity-60 transition-opacity': pending && data }"
        />

        <div v-if="data && items.length < total" class="mt-12 flex flex-col items-center gap-3">
          <p class="text-sm text-stone-600">Showing {{ items.length }} of {{ total }}</p>
          <button
            type="button"
            class="btn border border-ink hover:bg-ink hover:text-white"
            :disabled="loadingMore"
            @click="loadMore"
          >
            {{ loadingMore ? 'Loading…' : 'Load more' }}
          </button>
          <p v-if="loadMoreError" class="text-sm text-ember-600" role="alert">{{ loadMoreError }}</p>
        </div>
      </div>
    </div>

    <SlideOver :open="filtersOpen" title="Filters" side="left" @close="filtersOpen = false">
      <div class="p-5">
        <ShopFilters :facets="data?.facets ?? null" :filters="filters" @update="updateQuery" />
      </div>
      <template #footer>
        <div class="grid grid-cols-2 gap-3">
          <button type="button" class="btn border border-stone-300" :disabled="!activeFilters.length" @click="clearAll">Clear all</button>
          <button type="button" class="btn bg-ink text-white" @click="filtersOpen = false">
            Show {{ data ? total : '' }} {{ total === 1 ? 'style' : 'styles' }}
          </button>
        </div>
      </template>
    </SlideOver>
  </div>
</template>
