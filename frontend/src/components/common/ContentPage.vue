<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  intro?: string
}>()
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
    <p v-if="eyebrow" class="eyebrow mb-3 text-ember-600">{{ eyebrow }}</p>
    <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">{{ title }}</h1>
    <p v-if="intro" class="mt-5 text-lg leading-relaxed text-stone-600">{{ intro }}</p>
    <div class="mt-12 space-y-10">
      <slot />
    </div>
  </div>
</template>
