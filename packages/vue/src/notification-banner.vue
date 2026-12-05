<script lang="ts">
export { default as NotificationBannerStatus } from './notification-banner.status.vue';
</script>

<script setup lang="ts">
import { computed, normalizeClass, useId, useTemplateRef, type HTMLAttributes } from 'vue';
import {
  notificationDefaults,
  notificationSeverityLabels,
  type NotificationType,
} from '@dads-ui/core/notification-banner.model';
import { bannerClasses, styles } from '@dads-ui/styles/notification-banner';

interface NotificationBannerProps {
  type?: NotificationType;
  variant?: 'standard' | 'color-chip';
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  timestamp?: { dateTime: string; label: string };
  dismissible?: boolean;
  closeLabel?: string;
  /** Stretches over the banner. Keep the body noninteractive or use the actions slot instead. */
  link?: { href: string; label: string };
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<NotificationBannerProps>(), notificationDefaults);
const emit = defineEmits<{ dismiss: [] }>();
defineSlots<{ default?: () => unknown; actions?: () => unknown }>();

const headingId = useId();
const closeButton = useTemplateRef<HTMLButtonElement>('close-button');
defineExpose({ closeButton });
const classes = computed(() =>
  bannerClasses(props.type, props.variant, normalizeClass(props.class)),
);
</script>

<template>
  <section
    v-bind="$attrs"
    :aria-labelledby="headingId"
    :data-type="type"
    :data-style="variant"
    :class="classes.root"
  >
    <component :is="headingAs" :id="headingId" :class="styles.heading">
      <svg
        :class="classes.icon"
        viewBox="0 0 24 24"
        role="img"
        :aria-label="notificationSeverityLabels[type]"
      >
        <template v-if="type === 'success'">
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <path d="m17.6 9.6-7 7-4.3-4.3L7.7 11l2.9 2.9 5.7-5.6 1.3 1.4Z" fill="Canvas" />
        </template>
        <template v-else-if="type === 'error'">
          <path
            d="M8.25 21 3 15.75v-7.5L8.25 3h7.5L21 8.25v7.5L15.75 21h-7.5Z"
            fill="currentColor"
          />
          <path
            d="m12 13.4-2.85 2.85-1.4-1.4L10.6 12 7.75 9.15l1.4-1.4L12 10.6l2.85-2.85 1.4 1.4L13.4 12l2.85 2.85-1.4 1.4L12 13.4Z"
            fill="Canvas"
          />
        </template>
        <template v-else-if="type === 'warning'">
          <path d="M1 21 12 2l11 19H1Z" fill="currentColor" />
          <path d="M13 15h-2v-5h2v5Z" fill="Canvas" />
          <circle cx="12" cy="17" r="1" fill="Canvas" />
        </template>
        <template v-else>
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <circle cx="12" cy="8" r="1" fill="Canvas" />
          <path d="M11 11h2v6h-2z" fill="Canvas" />
        </template>
      </svg>
      <span :class="styles.headingText">{{ heading }}</span>
    </component>
    <button
      v-if="dismissible"
      ref="close-button"
      type="button"
      :class="styles.close"
      @click="emit('dismiss')"
    >
      <svg :class="styles.closeIcon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="m6.4 18.6-1-1 5.5-5.6-5.6-5.6 1.1-1 5.6 5.5 5.6-5.6 1 1.1L13 12l5.6 5.6-1 1L12 13l-5.6 5.6Z"
          fill="currentColor"
        />
      </svg>
      <span :class="styles.closeLabel">{{ closeLabel }}</span>
    </button>
    <div v-if="timestamp || $slots.default" :class="styles.body">
      <p v-if="timestamp" :class="styles.timestamp">
        <time :datetime="timestamp.dateTime">{{ timestamp.label }}</time>
      </p>
      <slot />
    </div>
    <div v-if="link || $slots.actions" :class="classes.actions" :style="classes.actionStyle">
      <a v-if="link" :class="styles.link" :href="link.href">
        <span :class="styles.linkLabel">{{ link.label }}</span>
      </a>
      <slot v-else name="actions" />
    </div>
  </section>
</template>
