<script setup lang="ts">
import ContentPage from '../components/common/ContentPage.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { useStoreInfo } from '../composables/useStoreInfo'
import { deliveryReturns } from '../content'
import { formatPrice } from '../format'

const { info } = useStoreInfo()

usePageMeta({
  title: 'Delivery & returns',
  description: 'Island-wide courier delivery or free store pickup, delivery charges by district, and how exchanges work at Veyro.',
})
</script>

<template>
  <ContentPage eyebrow="Help" title="Delivery & returns" :intro="deliveryReturns.intro">
    <section>
      <h2 class="text-2xl font-bold tracking-tight">Island-wide delivery</h2>
      <ul class="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-stone-700">
        <li v-for="line in deliveryReturns.delivery" :key="line">{{ line }}</li>
      </ul>

      <div v-if="info?.delivery_zones.length" class="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table class="w-full text-left text-sm">
          <caption class="sr-only">Delivery charges and times by zone</caption>
          <thead class="bg-stone-100 text-xs uppercase tracking-wider">
            <tr>
              <th scope="col" class="px-4 py-3">Zone</th>
              <th scope="col" class="px-4 py-3">Charge</th>
              <th scope="col" class="px-4 py-3">Estimated time</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200">
            <tr v-for="zone in info.delivery_zones" :key="zone.name">
              <th scope="row" class="px-4 py-3 font-semibold">{{ zone.label }}</th>
              <td class="px-4 py-3">{{ zone.charge ? formatPrice(zone.charge) : 'Free' }}</td>
              <td class="px-4 py-3">{{ zone.estimated_days || '–' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="info?.free_delivery_over" class="mt-3 text-sm font-semibold">Free delivery on orders over {{ formatPrice(info.free_delivery_over) }}.</p>
    </section>

    <section>
      <h2 class="text-2xl font-bold tracking-tight">Free store pickup</h2>
      <ul class="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-stone-700">
        <li v-for="line in deliveryReturns.pickup" :key="line">{{ line }}</li>
      </ul>
      <ul v-if="info?.pickup_locations.length" class="mt-5 grid gap-4 sm:grid-cols-2">
        <li v-for="location in info.pickup_locations" :key="location.name" class="rounded-2xl border border-stone-200 bg-white p-5 text-sm">
          <p class="font-semibold">{{ location.label }}</p>
          <p v-if="location.address" class="mt-1 whitespace-pre-line text-stone-600">{{ location.address }}</p>
          <p v-if="location.opening_hours" class="mt-2 text-stone-600">{{ location.opening_hours }}</p>
        </li>
      </ul>
    </section>

    <section>
      <h2 class="text-2xl font-bold tracking-tight">Exchanges & returns</h2>
      <ul class="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-stone-700">
        <li v-for="line in deliveryReturns.returns" :key="line">{{ line }}</li>
      </ul>
      <RouterLink to="/contact" class="mt-5 inline-block font-semibold underline underline-offset-4">Contact us</RouterLink>
    </section>
  </ContentPage>
</template>
