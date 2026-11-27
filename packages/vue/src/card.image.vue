<script setup lang="ts">
import { normalizeClass, type ImgHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/card';

interface CardImageProps extends /* @vue-ignore */ ImgHTMLAttributes {
  alt: string;
  class?: ImgHTMLAttributes['class'];
}

const props = defineProps<CardImageProps>();
</script>

<template>
  <img :alt="alt" :class="cn(styles.image, normalizeClass(props.class))" />
</template>
