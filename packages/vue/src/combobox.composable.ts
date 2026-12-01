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
  const trigger = () => root.value?.querySelector('button');
  const view = computed(() => {
    const parts = bind(props, {
      id,
      value: model.value,
      query: query.value,
      restoreTriggerFocus: () => trigger()?.focus(),
      setQuery: (next) => (query.value = next),
      commitValue,
      prepareFilter() {
        const button = trigger();
        anchor.value = button ?? null;
        // Keep SDK pointer focus on the trigger until the popup input mounts.
        button?.focus({ preventScroll: true });
      },
    });
    return {
      ...parts,
      focusInvalid(target: EventTarget | null) {
        if (!parts.selection || !(target instanceof Element) || !target.matches(':invalid')) return;
        const button = trigger();
        if (button?.getAttribute('aria-expanded') === 'false') button.focus();
      },
    };
  });
  watch(
    [model, () => view.value.selected],
    ([value, selected]) => {
      if (value != null && value !== selected) commitValue(selected);
    },
    { immediate: true },
  );
  return { view, anchor, query };
}
