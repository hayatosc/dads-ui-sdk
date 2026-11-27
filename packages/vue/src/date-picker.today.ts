import { onMounted, onUnmounted, shallowRef, watch } from 'vue';
import { todayDate } from '@ui-sdk/core/date';

export function useDatePickerToday(enabled: () => boolean = () => true) {
  const today = shallowRef<string | null>(null);
  let stop: (() => void) | undefined;
  onMounted(() => {
    stop = watch(
      enabled,
      (active, _, onCleanup) => {
        if (!active) return;
        let timer: number;
        function refresh() {
          const now = new Date();
          today.value = todayDate();
          const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
          window.clearTimeout(timer);
          timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
        }
        refresh();
        window.addEventListener('focus', refresh);
        onCleanup(() => {
          window.clearTimeout(timer);
          window.removeEventListener('focus', refresh);
        });
      },
      { immediate: true },
    );
  });
  onUnmounted(() => stop?.());
  return today;
}
