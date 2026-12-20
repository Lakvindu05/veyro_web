<script setup lang="ts">
import { Clock, Mail, MapPin, MessageCircle, Phone, Store } from 'lucide-vue-next'
import { computed } from 'vue'

import ContentPage from '../components/common/ContentPage.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { useStoreInfo } from '../composables/useStoreInfo'
import { site } from '../site'

const { info } = useStoreInfo()
const hasDetails = computed(() => Boolean(site.email || site.phone || site.whatsapp || site.address))

usePageMeta({ title: 'Contact us', description: 'Questions about sizing, an order or an exchange? Get in touch with Veyro.' })
</script>

<template>
  <ContentPage eyebrow="Help" title="Contact us" intro="Questions about sizing, an order or an exchange? We’re happy to help.">
    <section>
      <ul v-if="hasDetails" class="grid gap-4 sm:grid-cols-2">
        <li v-if="site.email" class="rounded-2xl border border-stone-200 bg-white p-5">
          <Mail class="size-5 text-ember-500" aria-hidden="true" />
          <p class="mt-3 text-sm text-stone-600">Email</p>
          <a :href="`mailto:${site.email}`" class="font-semibold hover:underline">{{ site.email }}</a>
        </li>
        <li v-if="site.phone" class="rounded-2xl border border-stone-200 bg-white p-5">
          <Phone class="size-5 text-ember-500" aria-hidden="true" />
          <p class="mt-3 text-sm text-stone-600">Phone</p>
          <a :href="`tel:${site.phone.replace(/\s/g, '')}`" class="font-semibold hover:underline">{{ site.phone }}</a>
        </li>
        <li v-if="site.whatsapp" class="rounded-2xl border border-stone-200 bg-white p-5">
          <MessageCircle class="size-5 text-ember-500" aria-hidden="true" />
          <p class="mt-3 text-sm text-stone-600">WhatsApp</p>
          <a :href="`https://wa.me/${site.whatsapp}`" target="_blank" rel="noopener" class="font-semibold hover:underline">Message us</a>
        </li>
        <li v-if="site.address" class="rounded-2xl border border-stone-200 bg-white p-5">
          <MapPin class="size-5 text-ember-500" aria-hidden="true" />
          <p class="mt-3 text-sm text-stone-600">Address</p>
          <p class="font-semibold">{{ site.address }}</p>
          <p v-if="site.hours" class="mt-1 flex items-center gap-1.5 text-sm text-stone-600">
            <Clock class="size-3.5" aria-hidden="true" />{{ site.hours }}
          </p>
        </li>
      </ul>
      <p v-else class="rounded-2xl border border-dashed border-stone-300 p-6 text-stone-600">
        Our contact details will be here soon.
      </p>
    </section>

    <section v-if="info?.pickup_locations.length">
      <h2 class="text-2xl font-bold tracking-tight">Visit us</h2>
      <ul class="mt-5 grid gap-4 sm:grid-cols-2">
        <li v-for="location in info.pickup_locations" :key="location.name" class="rounded-2xl border border-stone-200 bg-white p-5">
          <Store class="size-5 text-ember-500" aria-hidden="true" />
          <p class="mt-3 font-semibold">{{ location.label }}</p>
          <p v-if="location.address" class="mt-1 whitespace-pre-line text-sm text-stone-600">{{ location.address }}</p>
          <p v-if="location.opening_hours" class="mt-2 text-sm text-stone-600">{{ location.opening_hours }}</p>
          <a v-if="location.phone" :href="`tel:${location.phone.replace(/\s/g, '')}`" class="mt-2 block text-sm font-semibold hover:underline">{{ location.phone }}</a>
        </li>
      </ul>
    </section>
  </ContentPage>
</template>
