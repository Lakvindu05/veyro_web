<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { ref, watch } from 'vue'

import type { Facets } from '../../api/types'
import { formatPrice } from '../../format'

export interface FilterState {
  gender: string
  colour: string
  size: string
  min_price: string
  max_price: string
}

const props = defineProps<{
  facets: Facets | null
  filters: FilterState
  // Category pages for kids' shoes etc. may still show the gender filter; hide it when there's one choice
}>()

const emit = defineEmits<{ update: [patch: Partial<FilterState>] }>()

function toggle(key: 'gender' | 'colour' | 'size', value: string) {
  emit('update', { [key]: props.filters[key] === value ? '' : value })
}

// Price inputs apply when the visitor leaves the field or presses Enter
const minPrice = ref(props.filters.min_price)
const maxPrice = ref(props.filters.max_price)
watch(() => [props.filters.min_price, props.filters.max_price], ([min, max]) => {
  minPrice.value = min ?? ''
  maxPrice.value = max ?? ''
})

function applyPrice() {
  const clean = (value: string) => (value && Number(value) > 0 ? String(Math.floor(Number(value))) : '')
  emit('update', { min_price: clean(String(minPrice.value ?? '')), max_price: clean(String(maxPrice.value ?? '')) })
}
</script>

<template>
  <div class="space-y-8">
    <fieldset v-if="facets?.genders.length">
      <legend class="eyebrow mb-3 text-stone-600">Gender</legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="gender in facets.genders"
          :key="gender"
          type="button"
          class="min-h-11 rounded-full border px-4 text-sm font-semibold transition"
          :class="filters.gender === gender ? 'border-ink bg-ink text-white' : 'border-stone-300 hover:border-ink'"
          :aria-pressed="filters.gender === gender"
          @click="toggle('gender', gender)"
        >
          {{ gender }}
        </button>
      </div>
    </fieldset>

    <fieldset v-if="facets?.sizes.length">
      <legend class="eyebrow mb-3 text-stone-600">Size</legend>
      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="size in facets.sizes"
          :key="size"
          type="button"
          class="min-h-11 rounded-lg border text-sm font-semibold transition"
          :class="filters.size === size ? 'border-ink bg-ink text-white' : 'border-stone-300 bg-white hover:border-ink'"
          :aria-pressed="filters.size === size"
          @click="toggle('size', size)"
        >
          {{ size }}
        </button>
      </div>
    </fieldset>

    <fieldset v-if="facets?.colours.length">
      <legend class="eyebrow mb-3 text-stone-600">Colour</legend>
      <ul class="space-y-1">
        <li v-for="colour in facets.colours" :key="colour.name">
          <button
            type="button"
            class="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-sm hover:bg-stone-100"
            :aria-pressed="filters.colour === colour.name"
            @click="toggle('colour', colour.name)"
          >
            <span
              class="flex size-5 items-center justify-center rounded-full ring-1 ring-stone-300"
              :style="{ backgroundColor: colour.hex || '#d6d3d1' }"
            >
              <Check v-if="filters.colour === colour.name" class="size-3.5 text-white mix-blend-difference" aria-hidden="true" />
            </span>
            <span :class="{ 'font-bold': filters.colour === colour.name }">{{ colour.name }}</span>
            <span class="ml-auto text-xs text-stone-500">{{ colour.count }}</span>
          </button>
        </li>
      </ul>
    </fieldset>

    <fieldset>
      <legend class="eyebrow mb-3 text-stone-600">Price (Rs)</legend>
      <div class="flex items-center gap-2">
        <label class="flex-1">
          <span class="sr-only">Minimum price</span>
          <input
            v-model="minPrice"
            type="number"
            inputmode="numeric"
            min="0"
            step="100"
            class="field"
            :placeholder="facets ? `Min ${Math.floor(facets.price_min)}` : 'Min'"
            @change="applyPrice"
            @keydown.enter.prevent="applyPrice"
          >
        </label>
        <span aria-hidden="true">–</span>
        <label class="flex-1">
          <span class="sr-only">Maximum price</span>
          <input
            v-model="maxPrice"
            type="number"
            inputmode="numeric"
            min="0"
            step="100"
            class="field"
            :placeholder="facets ? `Max ${Math.ceil(facets.price_max)}` : 'Max'"
            @change="applyPrice"
            @keydown.enter.prevent="applyPrice"
          >
        </label>
      </div>
      <p v-if="facets && facets.price_max" class="mt-2 text-xs text-stone-500">
        From {{ formatPrice(facets.price_min) }} to {{ formatPrice(facets.price_max) }}
      </p>
    </fieldset>
  </div>
</template>
