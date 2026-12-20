<script setup lang="ts">
import { Mail, MapPin, Phone } from 'lucide-vue-next'

import { helpLinks, navLinks, site } from '../../site'

const year = new Date().getFullYear()
const socials = Object.entries(site.social)
  .filter(([, url]) => url)
  .map(([name, url]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), url }))
</script>

<template>
  <footer class="mt-24 bg-ink text-stone-300">
    <div class="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
      <div>
        <p class="text-2xl font-extrabold tracking-[0.28em] text-white">VEYRO</p>
        <p class="mt-4 max-w-xs text-sm leading-relaxed">{{ site.tagline }}. Island-wide delivery, or collect in store.</p>
        <p class="mt-6 flex flex-wrap items-center gap-2 text-xs">
          <span class="text-stone-400">Pay in 3 with</span>
          <span class="rounded bg-white px-1.5 py-0.5 font-bold tracking-wide text-ink">KOKO</span>
          <span class="rounded bg-moss-600 px-1.5 py-0.5 font-bold tracking-wide text-white">MINTPAY</span>
        </p>
      </div>

      <div>
        <h2 class="eyebrow text-white">Shop</h2>
        <ul class="mt-5 space-y-3 text-sm">
          <li v-for="link in navLinks" :key="link.label">
            <RouterLink :to="link.to" class="transition hover:text-white">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </div>

      <div>
        <h2 class="eyebrow text-white">Help</h2>
        <ul class="mt-5 space-y-3 text-sm">
          <li v-for="link in helpLinks" :key="link.to">
            <RouterLink :to="link.to" class="transition hover:text-white">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </div>

      <div>
        <h2 class="eyebrow text-white">Get in touch</h2>
        <ul class="mt-5 space-y-3 text-sm">
          <li v-if="site.email" class="flex items-start gap-3">
            <Mail class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <a :href="`mailto:${site.email}`" class="transition hover:text-white">{{ site.email }}</a>
          </li>
          <li v-if="site.phone" class="flex items-start gap-3">
            <Phone class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <a :href="`tel:${site.phone.replace(/\s/g, '')}`" class="transition hover:text-white">{{ site.phone }}</a>
          </li>
          <li v-if="site.address" class="flex items-start gap-3">
            <MapPin class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{{ site.address }}</span>
          </li>
          <li>
            <RouterLink to="/contact" class="transition hover:text-white">Contact page</RouterLink>
          </li>
        </ul>
        <ul v-if="socials.length" class="mt-6 flex gap-4 text-sm">
          <li v-for="social in socials" :key="social.name">
            <a :href="social.url" target="_blank" rel="noopener" class="font-semibold transition hover:text-white">{{ social.name }}</a>
          </li>
        </ul>
      </div>
    </div>

    <div class="border-t border-white/10">
      <div class="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-stone-400 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <p>© {{ year }} {{ site.name }}. All rights reserved.</p>
        <p class="flex gap-5">
          <RouterLink to="/delivery-returns" class="hover:text-white">Delivery & Returns</RouterLink>
          <RouterLink to="/privacy" class="hover:text-white">Privacy</RouterLink>
        </p>
      </div>
    </div>
  </footer>
</template>
