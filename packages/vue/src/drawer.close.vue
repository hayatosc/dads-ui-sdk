<script setup lang="ts">
import type { ButtonHTMLAttributes } from 'vue';
import HamburgerMenuButton from './hamburger-menu-button.vue';

interface DrawerCloseProps
  extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, 'type' | 'aria-controls' | 'aria-expanded'> {
  controls: string;
  closeLabel?: string | undefined;
}

defineOptions({ inheritAttrs: false });
withDefaults(defineProps<DrawerCloseProps>(), { closeLabel: '閉じる' });
const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <HamburgerMenuButton
    v-bind="$attrs"
    :controls="controls"
    :close-label="closeLabel"
    expanded
    @update:expanded="emit('close')"
  />
</template>
