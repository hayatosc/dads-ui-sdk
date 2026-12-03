<script setup lang="ts">
import { computed, normalizeClass, onMounted, ref, watch, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { Progress, ProgressLabel, ProgressValue } from '@ui-sdk/vue/progress';
import {
  formatPercent,
  normalizeProgress,
  progressAnnouncementTiming,
  progressMessages,
  roundVisiblePercent,
  type ProgressMessages,
} from '@dads-ui/core/progress-indicator.model';
import { styles } from '@dads-ui/styles/progress-indicator';
import ProgressGraphic from './progress-indicator.graphic.vue';

interface BaseProps {
  label: string;
  layout?: 'stacked' | 'inlined' | 'stacked-underlay';
  size?: 'sm' | 'lg';
  active?: boolean;
  intent?: 'explicit' | 'passive';
  messages?: ProgressMessages;
  class?: HTMLAttributes['class'];
}
type ProgressIndicatorProps = BaseProps &
  ({ kind?: 'spinner' | 'linear'; value?: number | null } | { kind: 'static'; value?: never });

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ProgressIndicatorProps>(), {
  layout: 'stacked',
  kind: 'spinner',
  active: true,
  intent: 'passive',
  messages: () => progressMessages,
});

const percent = computed(() => normalizeProgress(props.value));
const small = computed(() => (props.size ?? (props.layout === 'inlined' ? 'sm' : 'lg')) === 'sm');
const announcement = ref('');

// Watch the operation, not the reading: ticks use current values without restarting the timers.
onMounted(() => {
  watch(
    [() => props.active, () => props.intent] as const,
    ([active, intent], [wasActive, previousIntent], onCleanup) => {
      if (intent !== 'explicit') {
        announcement.value = '';
        return;
      }
      if (!active && !(wasActive && previousIntent === 'explicit')) return;

      let show: ReturnType<typeof setTimeout>;
      let clear: ReturnType<typeof setTimeout>;
      function announce(message: () => string) {
        show = setTimeout(() => {
          announcement.value = message();
          clear = setTimeout(() => (announcement.value = ''), progressAnnouncementTiming.clear);
        }, progressAnnouncementTiming.show);
      }
      announce(() => (active ? props.messages.start : props.messages.end));
      const interval = active
        ? setInterval(
            () => announce(() => props.messages.ongoing(percent.value)),
            progressAnnouncementTiming.ongoing,
          )
        : undefined;
      onCleanup(() => {
        clearTimeout(show);
        clearTimeout(clear);
        clearInterval(interval);
      });
    },
    { immediate: true },
  );
});
</script>

<template>
  <Progress
    v-if="active"
    v-bind="$attrs"
    :min="0"
    :max="100"
    :value="percent"
    :format="formatPercent"
    :style="percent === null ? undefined : { '--value': percent }"
    :data-type="layout"
    :class="
      cn(
        styles.root,
        kind === 'linear' ? styles.linearUnderlay : styles.radialUnderlay,
        normalizeClass(props.class),
      )
    "
  >
    <ProgressGraphic :kind="kind" :small="small" :indeterminate="percent === null" />
    <span>
      <ProgressLabel>{{ label }}</ProgressLabel>
      {{ percent === null ? '' : ' ' }}
      <ProgressValue v-if="percent !== null" :class="styles.percentage">
        (<span>{{ roundVisiblePercent(percent) }}</span>%)
      </ProgressValue>
    </span>
  </Progress>
  <span v-if="intent === 'explicit'" role="status" aria-atomic="true" :class="styles.announcement">
    {{ announcement }}
  </span>
</template>
