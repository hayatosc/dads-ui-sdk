<script setup lang="ts">
import { cn } from 'cn';
import { normalizeClass, useId, type HTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/emergency-banner';

interface EmergencyBannerProps extends /* @vue-ignore */ HTMLAttributes {
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  timestamp?: { dateTime: string; label: string };
  action?: { href: string; label: string; newTab?: boolean };
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<EmergencyBannerProps>(), { headingAs: 'h2' });
defineSlots<{ default?: () => unknown }>();

const headingId = useId();
</script>

<template>
  <article
    v-bind="$attrs"
    :class="cn(styles.root, normalizeClass(props.class))"
    :aria-labelledby="headingId"
  >
    <header :class="styles.header">
      <component :is="headingAs" :id="headingId" :class="styles.heading"
        >【緊急】{{ heading }}</component
      >
      <time v-if="timestamp" :class="styles.timestamp" :datetime="timestamp.dateTime">
        {{ timestamp.label }}
      </time>
    </header>
    <div v-if="$slots.default" :class="styles.body"><slot /></div>
    <div v-if="action" :class="styles.action">
      <a
        :class="styles.button"
        :href="action.href"
        :target="action.newTab ? '_blank' : undefined"
        :rel="action.newTab ? 'noopener' : undefined"
      >
        {{ action.label }}
        <template v-if="action.newTab">
          {{ ' ' }}
          <span :class="styles.buttonIcon">
            <svg
              :class="styles.buttonIconGlyph"
              viewBox="0 0 48 48"
              role="img"
              aria-label="新規タブで開きます"
            >
              <path
                d="M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </template>
      </a>
    </div>
  </article>
</template>
