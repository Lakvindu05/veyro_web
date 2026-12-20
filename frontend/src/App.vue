<script setup lang="ts">
import manrope from '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url'
import { useHead } from '@unhead/vue'
import { onMounted } from 'vue'

import PublicLayout from './layouts/PublicLayout.vue'
import { useCartStore } from './stores/cart'

// Preload the font used above the fold so the header and hero don't reflow when it arrives
useHead({
  link: [{
    rel: 'preload',
    as: 'font' as const,
    type: 'font/woff2',
    href: manrope,
    crossorigin: 'anonymous' as const,
  }],
})

// The cart lives in this browser's storage; read it once the page has hydrated
const cart = useCartStore()
onMounted(() => cart.restore())
</script>

<template>
  <PublicLayout>
    <RouterView />
  </PublicLayout>
</template>
