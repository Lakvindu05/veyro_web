<script setup lang="ts">
import type { ProductDetail } from '../../api/types'
import ModalDialog from '../common/ModalDialog.vue'

defineProps<{
  open: boolean
  chart: NonNullable<ProductDetail['size_chart']>
}>()

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <ModalDialog :open="open" :title="`Size chart: ${chart.name}`" @close="emit('close')">
    <p class="mb-4 text-sm text-stone-600">
      Measure your foot from heel to longest toe, standing, and pick the size whose length (cm) is the same or just above.
    </p>
    <div class="overflow-x-auto rounded-xl border border-stone-200">
      <table class="w-full text-center text-sm">
        <caption class="sr-only">{{ chart.audience }} sizes in EU, UK, US and foot length in centimetres</caption>
        <thead class="bg-stone-100 text-xs uppercase tracking-wider">
          <tr>
            <th scope="col" class="px-3 py-3">Size</th>
            <th scope="col" class="px-3 py-3">EU</th>
            <th scope="col" class="px-3 py-3">UK</th>
            <th scope="col" class="px-3 py-3">US</th>
            <th scope="col" class="px-3 py-3">Foot length (cm)</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-200 bg-white">
          <tr v-for="row in chart.rows" :key="row.size">
            <th scope="row" class="px-3 py-2.5 font-bold">{{ row.size }}</th>
            <td class="px-3 py-2.5">{{ row.eu || '–' }}</td>
            <td class="px-3 py-2.5">{{ row.uk || '–' }}</td>
            <td class="px-3 py-2.5">{{ row.us || '–' }}</td>
            <td class="px-3 py-2.5">{{ row.cm || '–' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="chart.notes" class="mt-4 whitespace-pre-line text-sm text-stone-700">{{ chart.notes }}</p>
    <p class="mt-4 text-xs text-stone-500">Between sizes? We recommend the larger size. Not sure? Contact us before you order.</p>
  </ModalDialog>
</template>
