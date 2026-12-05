import type { Combobox as ComboboxRoot } from '@ui-sdk/vue/combobox';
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
    const handlers = {
      onValueChange(next, details) {
        if (!parts.proposeValue(next, details.reason === 'input-change' ? 'draft' : 'confirmed'))
          details.cancel();
      },
      onOpenChange(open, { reason }) {
        parts.changeVisibility(open, reason === 'item-press' || reason === 'escape-key');
      },
      onOpenChangeComplete: parts.completeVisibilityChange,
    } satisfies Pick<
      InstanceType<typeof ComboboxRoot>['$props'],
      'onValueChange' | 'onOpenChange' | 'onOpenChangeComplete'
    >;
    return {
      ...parts,
      root: { ...parts.root, ...handlers },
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
