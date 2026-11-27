import type { ChangeDetails } from '@ui-sdk/core';
import type {
  ComboboxOpenChangeReason,
  ComboboxValueChangeReason,
  ListAnnouncement,
} from '@ui-sdk/core/combobox';

export type ComboboxMode = 'selection' | 'suggestion';

export interface ComboboxFieldProps {
  mode: ComboboxMode;
  label: string;
  /** Each distinct label is also its submitted value. */
  options: readonly string[];
  name?: string | undefined;
  disabled?: boolean;
  required?: boolean;
  description?: string | undefined;
  error?: string | undefined;
}

export const comboboxCopy = {
  placeholder: '選択してください',
  empty: '該当する候補はありません。',
};

export function announce(change: ListAnnouncement) {
  return change.type === 'results'
    ? `候補は${change.count}件です。`
    : `${change.label}を解除しました。`;
}

export function listedValue(value: string | null | undefined, options: readonly string[]) {
  return value != null && options.includes(value) ? value : null;
}

interface ComboboxBindings {
  id: string;
  value: string | null | undefined;
  query: string;
  trigger: () => HTMLButtonElement | null | undefined;
  setQuery: (query: string) => void;
  commitValue: (value: string | null) => void;
  prepareFilter?: (trigger: HTMLButtonElement | null | undefined) => void;
}

export function createComboboxBehavior() {
  let returnFocus = false;

  return function bind(props: ComboboxFieldProps, bindings: ComboboxBindings) {
    const { mode, label, options, name, description, error } = props;
    const { id, value, query, trigger, setQuery, commitValue, prepareFilter } = bindings;
    const selection = mode === 'selection';
    const labelId = `${id}-label`;
    const valueId = `${id}-value`;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const field = { ...(name !== undefined && { name }), required: !!props.required };
    const fieldAria = {
      'aria-invalid': error ? true : undefined,
      'aria-describedby':
        [description && hintId, error && errorId].filter(Boolean).join(' ') || undefined,
    };
    return {
      selection,
      selected: selection ? listedValue(value, options) : (value ?? null),
      labelId,
      valueId,
      hintId,
      errorId,
      root: {
        disabled: !!props.disabled,
        allowCustomValue: !selection,
        announcement: announce,
        ...(selection && { ...field, query }),
        onValueChange: (
          next: string | null,
          details: Pick<ChangeDetails<ComboboxValueChangeReason>, 'reason' | 'cancel'>,
        ) => {
          if (selection && details.reason === 'input-change') details.cancel();
          else commitValue(next);
        },
        onOpenChange: (
          open: boolean,
          { reason }: Pick<ChangeDetails<ComboboxOpenChangeReason>, 'reason'>,
        ) => {
          if (selection && open) {
            setQuery('');
            prepareFilter?.(trigger());
          }
          returnFocus = selection && !open && (reason === 'item-press' || reason === 'escape-key');
        },
        onOpenChangeComplete: (open: boolean) => {
          if (open || !returnFocus) return;
          returnFocus = false;
          trigger()?.focus();
        },
      },
      trigger: {
        id: `${id}-trigger`,
        'aria-labelledby': `${labelId} ${valueId}`,
        'aria-haspopup': 'listbox' as const,
        ...fieldAria,
      },
      input: {
        'aria-label': selection ? `${label}の候補を検索` : label,
        ...(!selection && field),
        ...fieldAria,
      },
      list: { 'aria-label': `${label}の候補` },
      focusInvalid(target: EventTarget | null) {
        // The SDK form control can receive focus while the popup input is unmounted.
        if (!selection || !(target instanceof Element) || !target.matches(':invalid')) return;
        const button = trigger();
        if (button?.getAttribute('aria-expanded') === 'false') button.focus();
      },
    };
  };
}
