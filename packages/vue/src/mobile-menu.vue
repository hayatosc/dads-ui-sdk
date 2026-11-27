<script lang="ts">
export type {
  MobileMenuItem,
  MobileMenuLink,
  MobileMenuMode,
  MobileMenuSection,
} from '@dads-ui/core/mobile-menu.model';
</script>

<script setup lang="ts">
import { normalizeClass, shallowRef, useId, type HTMLAttributes } from 'vue';
import type { MobileMenuItem, MobileMenuMode } from '@dads-ui/core/mobile-menu.model';
import Drawer from './drawer.vue';
import HamburgerMenuButton from './hamburger-menu-button.vue';
import MobileMenuNavigation from './mobile-menu.navigation.vue';

interface MobileMenuProps extends /* @vue-ignore */ HTMLAttributes {
  items: readonly MobileMenuItem[];
  mode?: MobileMenuMode;
  placement?: 'left' | 'right' | 'full';
  label?: string;
  backLabel?: string;
  closeLabel?: string;
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<MobileMenuProps>(), {
  label: 'メニュー',
  mode: 'drill-down',
  placement: 'right',
  backLabel: '戻る',
  closeLabel: '閉じる',
});

const open = shallowRef(false);
const drawerId = useId();
</script>

<template>
  <div :class="normalizeClass(props.class)">
    <HamburgerMenuButton
      v-model:expanded="open"
      :controls="drawerId"
      :label="label"
      aria-haspopup="dialog"
    />
    <Drawer :id="drawerId" v-model:open="open" :placement="placement" :close-label="closeLabel">
      <template #title>{{ label }}</template>
      <MobileMenuNavigation
        v-if="open"
        :items="items"
        :mode="mode"
        :label="label"
        :back-label="backLabel"
        @navigate="open = false"
      />
    </Drawer>
  </div>
</template>
