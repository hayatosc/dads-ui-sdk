<script setup lang="ts">
import { parts, styles } from '@dads-ui/styles/carousel';
import CarouselSlideImage from './carousel.slide-image.vue';
import type { CarouselSlide } from '@dads-ui/core/carousel.model';

defineProps<{ slide: CarouselSlide; index?: number }>();
</script>

<template>
  <component
    :is="slide.href ? 'a' : 'span'"
    :class="slide.href ? styles.mainLink : undefined"
    :href="slide.href || undefined"
    :draggable="slide.href ? false : undefined"
  >
    <span :class="styles.imageContainer">
      <span v-if="index !== undefined" :class="parts.span">スライド{{ index + 1 }}</span>
      <CarouselSlideImage :slide="slide" />
    </span>
  </component>
</template>
