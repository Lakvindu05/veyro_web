<script setup lang="ts">
import { computed } from 'vue'

import { getProducts } from '../api/client'
import SectionHeading from '../components/common/SectionHeading.vue'
import CategoryTiles from '../components/home/CategoryTiles.vue'
import HeroSection from '../components/home/HeroSection.vue'
import ProductGrid from '../components/product/ProductGrid.vue'
import { useAsyncData } from '../composables/useAsyncData'
import { usePageMeta } from '../composables/usePageMeta'
import { useStoreInfo } from '../composables/useStoreInfo'
import { site } from '../site'

const { info, instalments } = useStoreInfo()
const featured = useAsyncData('home:featured', () => getProducts({ featured: 1, page_length: 8 }))
const newArrivals = useAsyncData('home:new', () => getProducts({ new_arrivals: 1, sort: 'newest', page_length: 8 }))

// Categories ticked "Show on Home" in the Desk; all of them until any are ticked
const categories = computed(() => {
  const all = info.value?.categories ?? []
  const picked = all.filter(category => category.show_on_home)
  return picked.length ? picked : all
})

usePageMeta({
  title: `${site.name} | ${site.tagline}`,
  description: 'Shop Veyro shoes for men, women and kids. Island-wide delivery or free store pickup, and pay in 3 interest-free instalments with Koko or Mintpay.',
  schema: [{
    '@type': 'OnlineStore',
    'name': site.name,
    'description': site.tagline,
    ...(site.url ? { url: site.url } : {}),
    'currenciesAccepted': 'LKR',
    'areaServed': 'LK',
    ...(site.email ? { email: site.email } : {}),
    ...(site.phone ? { telephone: site.phone } : {}),
    ...(site.address ? { address: { '@type': 'PostalAddress', 'addressLocality': site.address, 'addressCountry': 'LK' } } : {}),
    ...(Object.values(site.social).some(Boolean) ? { sameAs: Object.values(site.social).filter(Boolean) } : {}),
  }],
})
</script>

<template>
  <div>
    <HeroSection />
    <!-- Hidden until the owner confirms the wording: <UspTiles /> (delivery, pay in 3, exchanges, fit) -->
    <CategoryTiles :categories="categories" />

    <section v-if="featured.loading.value || featured.data.value?.items.length" class="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Our picks" title="Featured" :link="{ label: 'Shop all', to: '/shop' }" />
      <ProductGrid :products="featured.data.value?.items" :loading="featured.loading.value" :instalments="instalments" />
    </section>

    <section v-if="newArrivals.loading.value || newArrivals.data.value?.items.length" class="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Just landed" title="New arrivals" :link="{ label: 'See all new', to: '/shop?sort=newest' }" />
      <ProductGrid :products="newArrivals.data.value?.items" :loading="newArrivals.loading.value" :instalments="instalments" />
    </section>

    <!-- Hidden until the owner writes the real brand story: <BrandStory /> -->
  </div>
</template>
