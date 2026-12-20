<script setup lang="ts">
import { hero } from '../../content'
</script>

<template>
  <section class="relative overflow-hidden bg-ink text-white">
    <img
      v-if="hero.image"
      :src="hero.image"
      :alt="hero.imageAlt"
      class="absolute inset-0 size-full object-cover opacity-60"
      fetchpriority="high"
    >
    <!-- Without a photo: an abstract sole outline in the brand colours -->
    <svg
      v-else
      class="absolute -right-24 top-1/2 h-[130%] -translate-y-1/2 text-white/[0.06] sm:-right-10 lg:right-0"
      viewBox="0 0 400 220"
      fill="none"
      stroke="currentColor"
      stroke-width="10"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M20 160c0-22 6-52 14-74 4-11 14-15 25-11 22 8 40 10 58 3 14-6 22-22 30-33 7-8 18-8 25 0 18 26 48 48 88 60 36 10 80 18 116 32 14 6 22 18 22 33v12H20v-22z" />
      <path d="M20 190h380" class="text-ember-500" stroke="var(--color-ember-500)" />
    </svg>

    <div class="relative mx-auto flex min-h-[32rem] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:min-h-[38rem] lg:px-8">
      <p class="eyebrow text-ember-500">{{ hero.eyebrow }}</p>
      <h1 class="mt-4 max-w-3xl text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
        {{ hero.title }}
      </h1>
      <p class="mt-6 max-w-xl text-lg leading-relaxed text-stone-300">{{ hero.text }}</p>
      <div class="mt-10 flex flex-wrap gap-3">
        <RouterLink :to="hero.primary.to" class="btn bg-white text-ink hover:bg-stone-100">{{ hero.primary.label }}</RouterLink>
        <RouterLink :to="hero.secondary.to" class="btn border border-white/40 hover:border-white">{{ hero.secondary.label }}</RouterLink>
      </div>
    </div>
  </section>
</template>
