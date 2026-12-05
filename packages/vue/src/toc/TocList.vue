<script lang="ts">
/**
 * Use the heading's unescaped ID and visible text; give it tabindex="-1" for native focus.
 * If an ID needs escaping in a URL fragment, its escaped spelling must not be another element's ID.
 */
export type TocItem = { targetId: string; label: string; items?: readonly TocItem[] };
</script>

<script setup lang="ts">
import { styles } from '@dads-ui/styles/toc';
import { List } from '../list';

// Give the recursive branch a distinct name from the Vue List it wraps.
defineOptions({ name: 'TocList' });
defineProps<{ items: readonly TocItem[]; currentTargetId: string | undefined }>();

function getTargetHref(targetId: string) {
  const fragment = `#${targetId}`;
  // Prefer an exact ID when the URL can preserve it without treating it as a fragment directive.
  if (!targetId.includes(':~:') && new URL(fragment, 'about:blank').hash === fragment) {
    return fragment;
  }
  return `#${encodeURIComponent(targetId)}`;
}
</script>

<template>
  <List :spacing="8" role="list">
    <li v-for="item in items" :key="item.targetId">
      <a
        :class="styles.link"
        :href="getTargetHref(item.targetId)"
        :aria-current="item.targetId === currentTargetId ? 'location' : undefined"
        >{{ item.label }}</a
      >
      <TocList v-if="item.items?.length" :items="item.items" :current-target-id="currentTargetId" />
    </li>
  </List>
</template>
