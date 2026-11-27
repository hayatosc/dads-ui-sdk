import { computed, ref, useId, watch, type Ref } from 'vue';
import { createComboboxBehavior, type ComboboxFieldProps } from '@dads-ui/core/combobox.model';

export function useDadsCombobox(
  props: ComboboxFieldProps,
  root: Readonly<Ref<HTMLDivElement | null>>,
  model: Readonly<Ref<string | null>>,
  commitValue: (value: string | null) => void,
) {
  const id = useId();
  const anchor = ref<HTMLButtonElement | null>(null);
  const query = ref('');
  const bind = createComboboxBehavior();
  const view = computed(() =>
    bind(props, {
      id,
      value: model.value,
      query: query.value,
      trigger: () => root.value?.querySelector('button'),
      setQuery: (next) => (query.value = next),
      commitValue,
      prepareFilter(trigger) {
        anchor.value = trigger ?? null;
        // Keep SDK pointer focus on the trigger until the popup input mounts.
        trigger?.focus({ preventScroll: true });
      },
    }),
  );
  watch(
    [model, () => view.value.selected],
    ([value, selected]) => {
      if (value != null && value !== selected) commitValue(selected);
    },
    { immediate: true },
  );
  return { view, anchor, query };
}
