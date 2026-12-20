<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  link?: { label: string, to: string }
}>()
</script>

<template>
  <div class="mb-8 flex items-end justify-between gap-6">
    <div>
      <p v-if="eyebrow" class="eyebrow mb-2 text-ember-600">{{ eyebrow }}</p>
      <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">{{ title }}</h2>
    </div>
    <RouterLink v-if="link" :to="link.to" class="-my-2.5 inline-flex min-h-10 shrink-0 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
      {{ link.label }} <span aria-hidden="true">→</span>
    </RouterLink>
  </div>
</template>
