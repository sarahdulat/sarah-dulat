<script setup lang="ts">
import { computed } from 'vue'

import type { ResponsiveImage } from '../types/caseStudy'

const props = withDefaults(
  defineProps<{
    image: ResponsiveImage
    alt: string
    sizes: string
    loading?: 'lazy' | 'eager'
    fetchpriority?: 'high' | 'low' | 'auto'
  }>(),
  { loading: 'lazy' },
)

const srcset = computed(() =>
  props.image.srcset.map(({ src, width }) => `${src} ${width}w`).join(', '),
)
</script>

<template>
  <img
    :src="image.src"
    :srcset="srcset"
    :sizes="sizes"
    :width="image.width"
    :height="image.height"
    :alt="alt"
    :loading="loading"
    :fetchpriority="fetchpriority"
    decoding="async"
  />
</template>
