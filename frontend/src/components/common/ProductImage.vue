<script setup lang="ts">
import { ref, watch } from 'vue'

// A product photo, or a neutral shoe outline when there's none (or it fails to load)
const props = withDefaults(defineProps<{
  src: string | null | undefined
  alt: string
  eager?: boolean
}>(), { eager: false })

const failed = ref(false)
watch(() => props.src, () => {
  failed.value = false
})
</script>

<template>
  <img
    v-if="src && !failed"
    :src="src"
    :alt="alt"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : 'auto'"
    decoding="async"
    @error="failed = true"
  >
  <div v-else role="img" :aria-label="alt || 'No photo yet'" class="flex items-center justify-center bg-stone-100 text-stone-300">
    <svg viewBox="0 0 120 60" class="w-1/2 max-w-40" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 44c0-6 2-14 4-20 1-3 4-4 7-3 6 2 11 3 16 1 4-2 6-6 8-9 2-2 5-2 7 0 5 7 13 13 24 16 10 3 22 5 32 9 4 2 6 5 6 9v3H8v-6z" />
      <path d="M8 50h106" />
      <path d="M44 22l6 6M50 18l6 6M56 15l6 6" />
    </svg>
  </div>
</template>
