<script setup lang="ts">
import { styles } from '@dads-ui/styles/notification-banner';

defineProps<{
  /** Mount with no message before an operation, then update this text in place. */
  message?: string;
  priority?: 'polite' | 'assertive';
}>();
</script>

<template>
  <span
    :class="styles.status"
    :role="priority === 'assertive' ? 'alert' : 'status'"
    aria-atomic="true"
  >
    {{ message }}
  </span>
</template>
