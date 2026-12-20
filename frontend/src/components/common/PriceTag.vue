<script setup lang="ts">
import { computed } from 'vue'

import { formatPrice, savePercent } from '../../format'

const props = withDefaults(defineProps<{
  price: number
  compareAt?: number | null
  large?: boolean
}>(), { compareAt: null, large: false })

const save = computed(() => savePercent(props.price, props.compareAt))
</script>

<template>
  <p class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
    <span class="font-bold" :class="[large ? 'text-2xl' : 'text-base', save ? 'text-ember-600' : '']">
      <span v-if="save" class="sr-only">Sale price</span>{{ formatPrice(price) }}
    </span>
    <template v-if="save">
      <s class="text-stone-500" :class="large ? 'text-base' : 'text-sm'"><span class="sr-only">Was</span>{{ formatPrice(compareAt) }}</s>
      <span v-if="large" class="rounded-full bg-ember-50 px-2.5 py-0.5 text-xs font-bold text-ember-600">Save {{ save }}%</span>
    </template>
  </p>
</template>
