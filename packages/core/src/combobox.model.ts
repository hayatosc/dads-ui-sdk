import type {
  ComboboxOpenChangeReason,
  ComboboxValueChangeReason,
  ListAnnouncement,
} from '@ui-sdk/core/combobox';

export type ComboboxMode = 'selection' | 'suggestion';

export function acceptsChange(mode: ComboboxMode, reason: ComboboxValueChangeReason) {
  return mode === 'suggestion' || reason !== 'input-change';
}

export function returnsToTrigger(
  mode: ComboboxMode,
  open: boolean,
  reason: ComboboxOpenChangeReason,
) {
  return mode === 'selection' && !open && (reason === 'item-press' || reason === 'escape-key');
}

export function announce(change: ListAnnouncement) {
  return change.type === 'results'
    ? `候補は${change.count}件です。`
    : `${change.label}を解除しました。`;
}

export function listedValue(value: string | null | undefined, options: readonly string[]) {
  return value != null && options.includes(value) ? value : null;
}
