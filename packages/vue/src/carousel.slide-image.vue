<script setup lang="ts">
import type { CarouselSlide } from '@dads-ui/core/carousel.model';

defineProps<{ slide: CarouselSlide; decorative?: boolean; backdrop?: boolean }>();
</script>

<template>
  <img
    :class="backdrop ? 'dads-backdrop-image' : 'block size-auto max-w-full'"
    :src="slide.src"
    :srcset="slide.srcSet"
    :width="slide.width"
    :height="slide.height"
    :alt="decorative ? '' : slide.alt"
    draggable="false"
  />
</template>
