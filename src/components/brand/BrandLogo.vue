<script setup lang="ts">
import { BRAND_NAME } from '@/lib/brand'
// Importé (et non servi depuis public/) : nom avec empreinte, donc mis en cache un an.
import logoUrl from '@/assets/brand/manyan-logo.webp'

/** Logo MANYAN (or, fond transparent) : lisible sur fond clair comme sur fond noir. */
withDefaults(defineProps<{ size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })

const heights = { sm: 'h-4', md: 'h-5', lg: 'h-7' } as const
</script>

<template>
  <img
    :src="logoUrl"
    :alt="BRAND_NAME"
    width="574"
    height="84"
    decoding="async"
    :class="[heights[size], 'w-auto shrink-0 select-none']"
    draggable="false"
  />
</template>
