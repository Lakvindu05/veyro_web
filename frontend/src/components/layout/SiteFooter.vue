<script setup lang="ts">
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-vue-next'

import { helpLinks, navLinks, site } from '../../site'

const year = new Date().getFullYear()
const hasContact = Boolean(site.email || site.phone || site.address)
const socials = Object.entries(site.social)
  .filter(([, url]) => url)
  .map(([name, url]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), url }))
</script>

<template>
  <footer class="mt-16 bg-ink text-stone-300 sm:mt-24">
    <div class="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:px-6 sm:py-16 md:gap-12 lg:grid-cols-4 lg:px-8">
      <div class="col-span-2 md:col-span-1">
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
        <ul class="mt-3 text-sm sm:mt-5 sm:space-y-1">
          <li v-for="link in navLinks" :key="link.label">
            <RouterLink :to="link.to" class="flex min-h-10 items-center transition hover:text-white">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </div>

      <div>
        <h2 class="eyebrow text-white">Help</h2>
        <ul class="mt-3 text-sm sm:mt-5 sm:space-y-1">
          <li v-for="link in helpLinks" :key="link.to">
            <RouterLink :to="link.to" class="flex min-h-10 items-center transition hover:text-white">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </div>

      <div v-if="hasContact || socials.length" class="col-span-2 md:col-span-1">
        <template v-if="hasContact">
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
            <RouterLink to="/contact" class="-my-2.5 inline-flex min-h-10 items-center transition hover:text-white">Contact page</RouterLink>
          </li>
        </ul>
        </template>

        <template v-if="socials.length">
          <h2 class="eyebrow text-white" :class="{ 'mt-8': hasContact }">Follow us</h2>
          <ul class="mt-3 flex flex-wrap gap-x-5 text-sm sm:mt-4">
            <li v-for="social in socials" :key="social.name">
              <a
                :href="social.url"
                target="_blank"
                rel="noopener"
                class="inline-flex min-h-10 items-center gap-1.5 font-semibold transition hover:text-white"
              >
                {{ social.name }}
                <ArrowUpRight class="size-3.5" aria-hidden="true" />
                <span class="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </template>
      </div>
    </div>

    <div class="border-t border-white/10">
      <div class="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {{ year }} {{ site.name }}. All rights reserved.</p>
        <p class="flex gap-5">
          <RouterLink to="/delivery-returns" class="inline-flex min-h-10 items-center hover:text-white">Delivery & Returns</RouterLink>
          <RouterLink to="/privacy" class="inline-flex min-h-10 items-center hover:text-white">Privacy</RouterLink>
        </p>
      </div>
    </div>
  </footer>
</template>
