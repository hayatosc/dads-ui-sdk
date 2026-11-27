<script lang="ts">
import type { HTMLAttributes } from 'vue';
import type { CarouselProps, CarouselSlide } from './carousel.vue';

export type { CarouselSlide } from './carousel.vue';

/** A titled gallery of 2–6 images with unique IDs, using the narrow Carousel layout at every width. */
export interface ImageSliderProps extends /* @vue-ignore */ HTMLAttributes {
  heading: string;
  headingAs?: CarouselProps['headingAs'];
  images: readonly CarouselSlide[];
}
</script>

<script setup lang="ts">
import Carousel from './carousel.vue';

defineOptions({ inheritAttrs: false });
defineProps<ImageSliderProps>();
</script>

<template>
  <Carousel
    v-bind="{ ...$attrs, ...(headingAs === undefined ? {} : { headingAs }) }"
    :heading="heading"
    :slides="images"
    layout="narrow"
  />
</template>
