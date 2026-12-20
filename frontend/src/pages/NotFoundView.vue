<script setup lang="ts">
import { usePageMeta } from '../composables/usePageMeta'

usePageMeta({ title: 'Page not found', description: 'This page doesn’t exist.', noindex: true })
</script>

<template>
  <div class="mx-auto max-w-lg px-4 py-28 text-center">
    <p class="eyebrow text-ember-600">404</p>
    <h1 class="mt-3 text-4xl font-extrabold tracking-tight">Page not found</h1>
    <p class="mt-3 text-stone-600">The page you’re looking for has moved or never existed.</p>
    <RouterLink to="/shop" class="btn mt-8 bg-ink text-white">Shop all</RouterLink>
  </div>
</template>
