<script lang="ts">
import type { HTMLAttributes } from 'vue';
import type { CarouselProps, CarouselSlide } from './carousel.vue';

export type { CarouselSlide } from './carousel.vue';

/** A titled gallery of 2–6 images with unique IDs, using the narrow Carousel layout at every width. */
export interface ImageSliderProps {
  heading: string;
  headingAs?: CarouselProps['headingAs'];
  images: readonly CarouselSlide[];
}
</script>

<script setup lang="ts">
import Carousel from './carousel.vue';
import { typedAttrs } from './typed-attrs';

defineOptions({ inheritAttrs: false });
defineProps<ImageSliderProps>();
const Attrs = typedAttrs<Omit<HTMLAttributes, keyof ImageSliderProps>>();
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <Carousel
      v-bind="{ ...native, ...(headingAs === undefined ? {} : { headingAs }) }"
      :heading="heading"
      :slides="images"
      layout="narrow"
    />
  </Attrs>
</template>
