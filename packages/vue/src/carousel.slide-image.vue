<script setup lang="ts">
import type { CarouselSlide } from '@dads-ui/core/carousel.model';

defineProps<{ slide: CarouselSlide; decorative?: boolean }>();
</script>

<template>
  <img
    :src="slide.src"
    :srcset="slide.srcSet"
    :width="slide.width"
    :height="slide.height"
    :alt="decorative ? '' : slide.alt"
    draggable="false"
  />
</template>
