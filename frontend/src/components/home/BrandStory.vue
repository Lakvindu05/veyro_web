<script setup lang="ts">
import { brandStory } from '../../content'
</script>

<template>
  <section class="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
    <div class="grid overflow-hidden rounded-3xl bg-stone-100 lg:grid-cols-2">
      <div class="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
        <p class="eyebrow text-ember-600">{{ brandStory.eyebrow }}</p>
        <h2 class="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{{ brandStory.title }}</h2>
        <p v-for="paragraph in brandStory.paragraphs" :key="paragraph" class="mt-5 leading-relaxed text-stone-600">{{ paragraph }}</p>
        <RouterLink :to="brandStory.cta.to" class="btn mt-8 self-start bg-ink text-white hover:bg-ink-soft">{{ brandStory.cta.label }}</RouterLink>
      </div>
      <div class="relative hidden min-h-80 items-center justify-center bg-ink lg:flex" aria-hidden="true">
        <span class="text-[7rem] font-extrabold tracking-[0.2em] text-white/90">VEYRO</span>
        <span class="absolute bottom-10 h-1.5 w-24 rounded-full bg-ember-500" />
      </div>
    </div>
  </section>
</template>
