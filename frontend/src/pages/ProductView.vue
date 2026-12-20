<script setup lang="ts">
import { Minus, Plus, Ruler, Store, Truck } from 'lucide-vue-next'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { trackAddToCart, trackProductView } from '../analytics'
import { getProduct } from '../api/client'
import type { ProductDetail, Variant } from '../api/types'
import PayInThree from '../components/common/PayInThree.vue'
import PriceTag from '../components/common/PriceTag.vue'
import ProductImage from '../components/common/ProductImage.vue'
import SectionHeading from '../components/common/SectionHeading.vue'
import ProductGrid from '../components/product/ProductGrid.vue'
import SizeChartModal from '../components/product/SizeChartModal.vue'
import { useAsyncData } from '../composables/useAsyncData'
import { absoluteUrl, usePageMeta } from '../composables/usePageMeta'
import { useStoreInfo } from '../composables/useStoreInfo'
import { formatPrice, savePercent } from '../format'
import { site } from '../site'
import { MAX_QTY, useCartStore } from '../stores/cart'

const route = useRoute()
const cart = useCartStore()
const { info, instalments } = useStoreInfo()

const slug = computed(() => String(route.params.slug ?? ''))
const { data: product, error, notFound, loading, reload } = useAsyncData<ProductDetail>(
  () => `product:${slug.value}`,
  () => getProduct(slug.value),
)

// Selection ---------------------------------------------------------------

const selectedColour = ref<string | null>(null)
const selectedSize = ref<string | null>(null)
const qty = ref(1)
const sizeError = ref(false)
const added = ref(false)
const activeImage = ref(0)
const sizeChartOpen = ref(false)

const hasColours = computed(() => Boolean(product.value?.colours.length))

function variantFor(colour: string | null, size: string): Variant | undefined {
  return product.value?.variants.find(v => v.size === size && (!hasColours.value || v.colour === colour))
}

function colourInStock(colour: string) {
  return product.value?.variants.some(v => v.colour === colour && v.in_stock) ?? false
}

// Start on the first colour that has stock; reset when moving to another product
watch(() => product.value?.slug, () => {
  const colours = product.value?.colours ?? []
  selectedColour.value = (colours.find(c => colourInStock(c.name)) ?? colours[0])?.name ?? null
  selectedSize.value = null
  qty.value = 1
  sizeError.value = false
  added.value = false
  activeImage.value = 0
  if (!import.meta.env.SSR && product.value) trackProductView(product.value.slug)
}, { immediate: true })

watch(selectedColour, () => {
  activeImage.value = 0
  slider.value?.scrollTo({ left: 0 })
  // Keep the size if it's available in the new colour too
  if (selectedSize.value && !variantFor(selectedColour.value, selectedSize.value)?.in_stock) selectedSize.value = null
})

// Sizes in the size chart's order, with what's in stock for the chosen colour
const sizes = computed(() => {
  const rows = product.value?.size_chart?.rows.map(row => row.size)
    ?? [...new Set(product.value?.variants.map(v => v.size) ?? [])]
  return rows.map(size => {
    const variant = variantFor(selectedColour.value, size)
    return { size, variant, available: Boolean(variant?.in_stock) }
  })
})

const selectedVariant = computed(() => (selectedSize.value ? variantFor(selectedColour.value, selectedSize.value) : undefined))
const price = computed(() => selectedVariant.value?.price || product.value?.price || 0)
const maxQty = computed(() => Math.min(MAX_QTY, Math.max(selectedVariant.value?.available ?? MAX_QTY, 1)))
const lowStock = computed(() => selectedVariant.value && selectedVariant.value.available > 0 && selectedVariant.value.available <= 3)
watch(maxQty, max => {
  if (qty.value > max) qty.value = max
})

// Photos for the chosen colour, plus photos not tied to any colour
const gallery = computed(() => {
  const p = product.value
  if (!p) return []
  const images = p.images.length ? p.images : (p.image ? [{ url: p.image, colour: null, alt: p.title }] : [])
  const forColour = images.filter(image => !image.colour || image.colour === selectedColour.value)
  const colourImage = p.colours.find(c => c.name === selectedColour.value)
  const list = forColour.length ? forColour : images
  // A colour's own photo, if it has one and it's not already in the list
  const swatchImage = (colourImage as { image?: string | null } | undefined)?.image
  if (swatchImage && !list.some(image => image.url === swatchImage))
    return [{ url: swatchImage, colour: selectedColour.value, alt: `${p.title} in ${selectedColour.value}` }, ...list]
  return list
})
const currentImage = computed(() => gallery.value[activeImage.value] ?? gallery.value[0] ?? null)

// Phones: the photos are a swipeable strip (CSS scroll snap); the dots follow the swipe
const slider = ref<HTMLElement | null>(null)

function onSlide() {
  const el = slider.value
  if (!el || !el.clientWidth) return
  const index = Math.round(el.scrollLeft / el.clientWidth)
  if (index !== activeImage.value) activeImage.value = index
}

function showImage(index: number) {
  activeImage.value = index
  slider.value?.scrollTo({ left: index * slider.value.clientWidth, behavior: 'smooth' })
}

// Phones: a bar with Add to cart stays at the bottom of the screen whenever the
// page's own button is out of view, so nobody has to scroll back up to buy
const buyRow = ref<HTMLElement | null>(null)
const buyRowVisible = ref(true)
let buyObserver: IntersectionObserver | undefined

watch(buyRow, el => {
  buyObserver?.disconnect()
  if (!el || typeof IntersectionObserver === 'undefined') return
  buyObserver = new IntersectionObserver(([entry]) => {
    buyRowVisible.value = Boolean(entry?.isIntersecting)
  })
  buyObserver.observe(el)
})
const soldOut = computed(() => sizes.value.length > 0 && !sizes.value.some(s => s.available))
const showBuyBar = computed(() => Boolean(product.value) && !buyRowVisible.value && !soldOut.value)

// While the bar shows, the page gets room for it at the bottom so it never hides the footer
watch(showBuyBar, show => {
  if (!import.meta.env.SSR) document.body.classList.toggle('has-buy-bar', show)
})
onBeforeUnmount(() => {
  buyObserver?.disconnect()
  if (!import.meta.env.SSR) document.body.classList.remove('has-buy-bar')
})

// Delivery and pickup summary from the shop's settings
const cheapestDelivery = computed(() => {
  const zones = info.value?.delivery_zones ?? []
  return zones.length ? Math.min(...zones.map(zone => zone.charge)) : null
})

function addToCart() {
  const p = product.value
  if (!p) return
  if (!selectedSize.value || !selectedVariant.value) {
    sizeError.value = true
    // Bring the sizes into the middle of the screen (clear of the sticky header and bar)
    nextTick(() => {
      const options = document.getElementById('size-options')
      options?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      options?.focus({ preventScroll: true })
    })
    return
  }
  const variant = selectedVariant.value
  cart.add({
    sku: variant.sku,
    title: p.title,
    slug: p.slug,
    image: currentImage.value?.url ?? p.image,
    colour: hasColours.value ? selectedColour.value : null,
    size: variant.size,
  }, qty.value)
  trackAddToCart(variant.sku)
  added.value = true
  cart.drawerOpen = true
}

// SEO ---------------------------------------------------------------------

usePageMeta(() => {
  const p = product.value
  if (!p) {
    return {
      title: notFound.value ? 'Product not found' : 'Shoes',
      description: 'Veyro footwear, designed in Sri Lanka.',
      noindex: notFound.value,
    }
  }
  const inStock = p.variants.some(v => v.in_stock)
  return {
    title: p.seo_title || p.title,
    description: p.seo_description || p.short_description || `${p.title} by Veyro. Pay in 3 with Koko or Mintpay, island-wide delivery or free store pickup.`,
    image: p.image,
    imageAlt: p.title,
    type: 'product',
    schema: [{
      '@type': 'Product',
      'name': p.title,
      'brand': { '@type': 'Brand', 'name': site.name },
      ...(p.short_description ? { description: p.short_description } : {}),
      ...(p.image && site.url ? { image: absoluteUrl(p.image) } : {}),
      ...(p.category ? { category: p.category } : {}),
      'sku': p.name,
      'offers': {
        '@type': 'Offer',
        'priceCurrency': 'LKR',
        'price': p.price,
        'availability': inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        ...(site.url ? { url: absoluteUrl(`/products/${p.slug}`) } : {}),
      },
    }],
  }
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
    <!-- Not found / failed -->
    <div v-if="!product && (notFound || error)" class="mx-auto max-w-lg py-24 text-center" role="alert">
      <h1 class="text-3xl font-extrabold tracking-tight">{{ notFound ? 'We can’t find that style' : 'Something went wrong' }}</h1>
      <p class="mt-3 text-stone-600">
        {{ notFound ? 'It may have sold out for good or moved. Have a look at what’s in store now.' : error }}
      </p>
      <div class="mt-8 flex justify-center gap-3">
        <button v-if="!notFound" type="button" class="btn border border-stone-300" @click="reload">Try again</button>
        <RouterLink to="/shop" class="btn bg-ink text-white">Shop all</RouterLink>
      </div>
    </div>

    <!-- Loading -->
    <div v-else-if="loading" class="grid animate-pulse gap-10 lg:grid-cols-2" aria-busy="true">
      <div class="aspect-square rounded-3xl bg-stone-200/70" />
      <div class="space-y-4 pt-4">
        <div class="h-4 w-1/4 rounded bg-stone-200/70" />
        <div class="h-9 w-3/4 rounded bg-stone-200/70" />
        <div class="h-6 w-1/3 rounded bg-stone-200/70" />
        <div class="h-24 rounded bg-stone-200/70" />
      </div>
      <span class="sr-only">Loading product</span>
    </div>

    <template v-else-if="product">
      <nav aria-label="Breadcrumb" class="-my-2.5 flex flex-wrap items-center text-xs text-stone-500">
        <RouterLink to="/" class="inline-flex min-h-10 items-center hover:text-ink">Home</RouterLink>
        <span class="mx-2" aria-hidden="true">/</span>
        <RouterLink to="/shop" class="inline-flex min-h-10 items-center hover:text-ink">Shop</RouterLink>
        <template v-if="product.category">
          <span class="mx-2" aria-hidden="true">/</span>
          <span>{{ product.category }}</span>
        </template>
      </nav>

      <div class="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <!-- Gallery -->
        <section aria-label="Photos" class="lg:sticky lg:top-32 lg:self-start">
          <!-- Phones and tablets: swipe through the photos, edge to edge -->
          <div class="relative -mx-4 sm:-mx-6 lg:hidden">
            <div
              ref="slider"
              class="no-scrollbar flex aspect-square snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-stone-100"
              @scroll.passive="onSlide"
            >
              <div v-for="(image, index) in (gallery.length ? gallery : [null])" :key="image?.url ?? 'placeholder'" class="size-full shrink-0 snap-center">
                <ProductImage
                  :src="image?.url"
                  :alt="image?.alt || `${product.title}${selectedColour ? ` in ${selectedColour}` : ''}`"
                  :eager="index === 0"
                  class="size-full object-cover"
                />
              </div>
            </div>
            <span
              v-if="savePercent(price, product.compare_at_price)"
              class="absolute left-4 top-4 rounded-full bg-ember-500 px-3 py-1 text-xs font-bold text-white"
            >
              Save {{ savePercent(price, product.compare_at_price) }}%
            </span>
            <div v-if="gallery.length > 1" class="absolute inset-x-0 bottom-3 flex justify-center gap-1">
              <button
                v-for="(image, index) in gallery"
                :key="image.url"
                type="button"
                class="flex size-6 items-center justify-center"
                :aria-current="index === activeImage"
                @click="showImage(index)"
              >
                <span class="sr-only">Show photo {{ index + 1 }} of {{ gallery.length }}</span>
                <span class="block h-1.5 rounded-full bg-ink transition-all" :class="index === activeImage ? 'w-5' : 'w-1.5 opacity-30'" />
              </button>
            </div>
          </div>

          <div class="relative hidden aspect-square overflow-hidden rounded-3xl bg-stone-100 lg:block">
            <ProductImage
              :src="currentImage?.url"
              :alt="currentImage?.alt || `${product.title}${selectedColour ? ` in ${selectedColour}` : ''}`"
              eager
              class="size-full object-cover"
            />
            <span
              v-if="savePercent(price, product.compare_at_price)"
              class="absolute left-4 top-4 rounded-full bg-ember-500 px-3 py-1 text-xs font-bold text-white"
            >
              Save {{ savePercent(price, product.compare_at_price) }}%
            </span>
          </div>
          <ul v-if="gallery.length > 1" class="mt-3 hidden grid-cols-6 gap-2 lg:grid">
            <li v-for="(image, index) in gallery" :key="image.url">
              <button
                type="button"
                class="block aspect-square w-full overflow-hidden rounded-xl bg-stone-100 ring-offset-2 transition"
                :class="index === activeImage ? 'ring-2 ring-ink' : 'opacity-75 hover:opacity-100'"
                :aria-current="index === activeImage"
                @click="activeImage = index"
              >
                <span class="sr-only">Show photo {{ index + 1 }}</span>
                <img :src="image.url" alt="" class="size-full object-cover" loading="lazy">
              </button>
            </li>
          </ul>
        </section>

        <!-- Details and buying -->
        <section aria-labelledby="product-title">
          <p v-if="product.is_new" class="eyebrow text-ember-600">New arrival</p>
          <h1 id="product-title" class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{{ product.title }}</h1>
          <p v-if="product.gender || product.category" class="mt-1 text-stone-600">
            {{ [product.gender, product.category].filter(Boolean).join(' · ') }}
          </p>

          <PriceTag class="mt-5" :price="price" :compare-at="product.compare_at_price" large />
          <PayInThree class="mt-4" :amount="price" :instalments="instalments" size="page" />

          <p v-if="product.short_description" class="mt-6 leading-relaxed text-stone-700">{{ product.short_description }}</p>

          <!-- Colour -->
          <fieldset v-if="product.colours.length" class="mt-8">
            <legend class="text-sm font-semibold">
              Colour: <span class="font-normal text-stone-600">{{ selectedColour }}</span>
            </legend>
            <div class="mt-3 flex flex-wrap gap-3">
              <button
                v-for="colour in product.colours"
                :key="colour.name"
                type="button"
                class="relative size-10 rounded-full ring-1 ring-stone-300 ring-offset-2 transition"
                :class="[
                  colour.name === selectedColour ? 'ring-2 ring-ink' : 'hover:ring-stone-500',
                  colourInStock(colour.name) ? '' : 'opacity-50',
                ]"
                :style="{ backgroundColor: colour.hex || '#d6d3d1' }"
                :aria-pressed="colour.name === selectedColour"
                :title="colour.name"
                @click="selectedColour = colour.name"
              >
                <span class="sr-only">{{ colour.name }}{{ colourInStock(colour.name) ? '' : ' (sold out)' }}</span>
              </button>
            </div>
          </fieldset>

          <!-- Size -->
          <fieldset class="mt-8">
            <div class="flex items-center justify-between">
              <legend class="text-sm font-semibold">
                Size<template v-if="product.size_chart">  <span class="font-normal text-stone-600">({{ product.size_chart.audience }})</span></template>
              </legend>
              <button
                v-if="product.size_chart?.rows.length"
                type="button"
                class="-my-2 flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
                @click="sizeChartOpen = true"
              >
                <Ruler class="size-4" aria-hidden="true" />
                Size chart
              </button>
            </div>
            <div
              id="size-options"
              tabindex="-1"
              class="mt-3 grid grid-cols-4 gap-2 outline-none sm:grid-cols-5"
              :aria-describedby="sizeError ? 'size-error' : undefined"
            >
              <button
                v-for="option in sizes"
                :key="option.size"
                type="button"
                class="relative rounded-xl border py-3 text-sm font-semibold transition"
                :class="[
                  selectedSize === option.size ? 'border-ink bg-ink text-white' : 'border-stone-300 bg-white hover:border-ink',
                  option.available ? '' : 'cursor-not-allowed border-stone-200 bg-stone-50 text-stone-400 line-through hover:border-stone-200',
                ]"
                :disabled="!option.available"
                :aria-pressed="selectedSize === option.size"
                @click="selectedSize = option.size; sizeError = false"
              >
                {{ option.size }}
                <span v-if="!option.available" class="sr-only">(sold out)</span>
              </button>
            </div>
            <p v-if="sizeError" id="size-error" class="mt-2 text-sm font-semibold text-ember-600" role="alert">Please choose a size.</p>
            <p v-else-if="lowStock" class="mt-2 text-sm font-semibold text-ember-600">Only {{ selectedVariant!.available }} left in this size</p>
            <p v-else-if="sizes.length && !sizes.some(s => s.available)" class="mt-2 text-sm text-stone-600">
              Sold out{{ selectedColour ? ` in ${selectedColour}` : '' }}.
            </p>
          </fieldset>

          <!-- Quantity and add to cart -->
          <div ref="buyRow" class="mt-8 flex gap-3">
            <div class="flex items-center rounded-full border border-stone-300 bg-white">
              <button type="button" class="rounded-full p-3.5 disabled:opacity-40" :disabled="qty <= 1" @click="qty--">
                <span class="sr-only">Decrease quantity</span>
                <Minus class="size-4" aria-hidden="true" />
              </button>
              <span class="w-8 text-center font-semibold" aria-live="polite"><span class="sr-only">Quantity </span>{{ qty }}</span>
              <button type="button" class="rounded-full p-3.5 disabled:opacity-40" :disabled="qty >= maxQty" @click="qty++">
                <span class="sr-only">Increase quantity</span>
                <Plus class="size-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              class="btn flex-1 bg-ink text-white hover:bg-ink-soft"
              :disabled="soldOut"
              @click="addToCart"
            >
              {{ soldOut ? 'Sold out' : 'Add to cart' }}
              <template v-if="selectedVariant"> · {{ formatPrice(price * qty) }}</template>
            </button>
          </div>
          <p v-if="added" class="mt-3 text-sm text-moss-600" role="status">Added to your cart.</p>

          <!-- Delivery and pickup -->
          <ul class="mt-8 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white text-sm">
            <li class="flex gap-3 p-4">
              <Truck class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <p class="font-semibold">Island-wide delivery</p>
                <p class="mt-0.5 text-stone-600">
                  <template v-if="cheapestDelivery !== null">From {{ formatPrice(cheapestDelivery) }}, depending on your district.</template>
                  <template v-else>Charges depend on your district and are shown at checkout.</template>
                  <template v-if="info?.free_delivery_over"> Free over {{ formatPrice(info.free_delivery_over) }}.</template>
                </p>
              </div>
            </li>
            <li class="flex gap-3 p-4">
              <Store class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <p class="font-semibold">Free store pickup</p>
                <p class="mt-0.5 text-stone-600">
                  <template v-if="info?.pickup_locations.length">Collect from {{ info.pickup_locations.map(location => location.label).join(', ') }}.</template>
                  <template v-else>Choose pickup at checkout.</template>
                </p>
              </div>
            </li>
          </ul>
          <RouterLink to="/delivery-returns" class="mt-1 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Delivery & returns</RouterLink>

          <!-- Specs and description -->
          <div v-if="product.specs.length" class="mt-10">
            <h2 class="text-lg font-bold">Details</h2>
            <dl class="mt-3 divide-y divide-stone-200 border-y border-stone-200 text-sm">
              <div v-for="spec in product.specs" :key="spec.label" class="grid grid-cols-[8rem_1fr] gap-4 py-3">
                <dt class="text-stone-600">{{ spec.label }}</dt>
                <dd class="font-medium">{{ spec.value }}</dd>
              </div>
            </dl>
          </div>

          <div v-if="product.description" class="mt-10">
            <h2 class="text-lg font-bold">Description</h2>
            <!-- Written by staff in the Desk's text editor -->
            <div class="prose-veyro mt-2 leading-relaxed text-stone-700" v-html="product.description" />
          </div>
        </section>
      </div>

      <section v-if="product.related.length" class="mt-24">
        <SectionHeading title="You might also like" />
        <ProductGrid :products="product.related" :instalments="instalments" />
      </section>

      <Transition
        enter-from-class="translate-y-full"
        leave-to-class="translate-y-full"
        enter-active-class="transition duration-200"
        leave-active-class="transition duration-150"
      >
        <div
          v-if="showBuyBar"
          class="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-paper/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden"
        >
          <div class="mx-auto flex max-w-2xl items-center gap-3">
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold">{{ product.title }}</p>
              <p class="truncate text-xs text-stone-600">
                <span class="font-semibold text-ember-600">{{ formatPrice(price) }}</span>
                <template v-if="selectedSize"> · {{ [selectedColour, `Size ${selectedSize}`].filter(Boolean).join(' · ') }}</template>
                <template v-else-if="selectedColour"> · {{ selectedColour }}</template>
              </p>
            </div>
            <button type="button" class="btn shrink-0 bg-ink px-5 text-white" @click="addToCart">
              {{ selectedVariant ? 'Add to cart' : 'Choose size' }}
            </button>
          </div>
        </div>
      </Transition>

      <SizeChartModal v-if="product.size_chart" :open="sizeChartOpen" :chart="product.size_chart" @close="sizeChartOpen = false" />
    </template>
  </div>
</template>
