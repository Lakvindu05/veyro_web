<script setup lang="ts">
import { computed } from 'vue'

import { formatPrice, instalment } from '../../format'

const props = withDefaults(defineProps<{
  amount: number
  instalments?: number
  // Card: one short line; page: names both providers
  size?: 'card' | 'page'
}>(), { instalments: 3, size: 'card' })

const each = computed(() => formatPrice(instalment(props.amount, props.instalments)))
</script>

<template>
  <p v-if="size === 'card'" class="text-xs text-stone-600">
    or {{ instalments }} × <span class="font-semibold text-ink">{{ each }}</span><span class="max-sm:hidden"> with Koko / Mintpay</span>
  </p>
  <div v-else class="rounded-xl bg-stone-100 px-4 py-3 text-sm">
    <p>Pay in {{ instalments }} × <strong>{{ each }}</strong> <span class="text-stone-600">· interest free</span></p>
    <p class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-stone-600">
      with
      <span class="rounded bg-ink px-1.5 py-0.5 text-xs font-bold tracking-wide text-white">KOKO</span>
      or
      <span class="rounded bg-moss-600 px-1.5 py-0.5 text-xs font-bold tracking-wide text-white">MINTPAY</span>
    </p>
  </div>
</template>
