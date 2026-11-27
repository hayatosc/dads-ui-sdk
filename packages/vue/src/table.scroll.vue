<script setup lang="ts">
import { ScrollArea, ScrollAreaContent, ScrollAreaViewport } from '@ui-sdk/vue/scroll-area';
import { styles } from '@dads-ui/styles/table';

defineProps<{ scrollable: boolean; captionId: string }>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <ScrollArea v-if="scrollable" :class="styles.scroll">
    <ScrollAreaViewport :class="styles.viewport" role="region" :aria-labelledby="captionId">
      <ScrollAreaContent><slot /></ScrollAreaContent>
    </ScrollAreaViewport>
  </ScrollArea>
  <slot v-else />
</template>
