<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/carousel';
import type { CarouselSlide } from '@dads-ui/core/carousel.model';
import CarouselSlideContent from './carousel.slide-content.vue';
import CarouselSlideImage from './carousel.slide-image.vue';

interface CarouselSlidePanelProps extends /* @vue-ignore */ HTMLAttributes {
  slide: CarouselSlide;
  index: number;
  current?: boolean;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<CarouselSlidePanelProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <span :class="cn(styles.number, styles.panelNumber)" :aria-current="current" aria-hidden="true">
    {{ index + 1 }}
  </span>
  <div v-bind="$attrs" :class="cn(styles.main, normalizeClass(props.class))">
    <slot><CarouselSlideContent :key="slide.id" :slide="slide" :index="index" /></slot>
  </div>
  <div :class="styles.mainBg" aria-hidden="true">
    <div><CarouselSlideImage :slide="slide" decorative /></div>
  </div>
</template>
