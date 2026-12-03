<script setup lang="ts">
import { normalizeClass, type ImgHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/card';

interface CardImageProps {
  alt: string;
  class?: ImgHTMLAttributes['class'];
}

const props = defineProps<CardImageProps>();
</script>

<template>
  <img :alt="alt" :class="cn(styles.image, normalizeClass(props.class))" />
</template>
