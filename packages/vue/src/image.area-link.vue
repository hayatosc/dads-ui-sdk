<script setup lang="ts">
import { normalizeClass, type AnchorHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/image';

interface ImageAreaLinkProps extends /* @vue-ignore */ AnchorHTMLAttributes {
  href: string;
  class?: AnchorHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<ImageAreaLinkProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <a v-bind="$attrs" :href="href" :class="cn(styles.imageArea, normalizeClass(props.class))">
    <slot />
  </a>
</template>
