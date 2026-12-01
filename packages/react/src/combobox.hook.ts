import type { ChangeDetails } from '@ui-sdk/core';
import type { ComboboxValueChangeReason } from '@ui-sdk/core/combobox';
import type { ComboboxProps as SdkComboboxProps } from '@ui-sdk/react/combobox';
import { useId, useState } from 'react';
import {
  createComboboxBehavior,
  listedValue,
  type ComboboxFieldProps,
} from '@dads-ui/core/combobox.model';

export interface ComboboxProps extends ComboboxFieldProps {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  className?: string;
}

export function useDadsCombobox(props: ComboboxProps) {
  const { value, defaultValue, onValueChange, options } = props;
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [query, setQuery] = useState('');
  const [bind] = useState(createComboboxBehavior);
  const [localValue, setLocalValue] = useState(() => listedValue(defaultValue, options));
  const view = bind(props, {
    id,
    value: value === undefined ? localValue : value,
    query,
    restoreTriggerFocus: () => anchor?.focus(),
    setQuery,
    commitValue(next) {
      if (props.mode === 'selection' && value === undefined) setLocalValue(next);
      onValueChange?.(next);
    },
  });
  if (view.selection && value === undefined && view.selected !== localValue)
    setLocalValue(view.selected);

  const handlers = {
    onValueChange(next: string | null, details: ChangeDetails<ComboboxValueChangeReason>) {
      if (!view.proposeValue(next, details.reason === 'input-change' ? 'draft' : 'confirmed'))
        details.cancel();
    },
    onOpenChange(open, { reason }) {
      view.changeVisibility(open, reason === 'item-press' || reason === 'escape-key');
    },
    onOpenChangeComplete: view.completeVisibilityChange,
  } satisfies Pick<
    SdkComboboxProps<string, false>,
    'onValueChange' | 'onOpenChange' | 'onOpenChangeComplete'
  >;
  return {
    ...view,
    focusInvalid(target: EventTarget | null) {
      // The SDK can focus the invalid form control before the popup input is mounted.
      if (
        view.selection &&
        anchor?.getAttribute('aria-expanded') === 'false' &&
        target instanceof Element &&
        target.matches(':invalid')
      )
        anchor.focus();
    },
    root: {
      ...view.root,
      ...handlers,
      ...(view.selection
        ? {
            value: view.selected,
            // Leave controlled values alone on reset unless the caller supplied a default.
            ...((value === undefined || defaultValue !== undefined) && {
              defaultValue: listedValue(defaultValue, options),
            }),
            onQueryChange: setQuery,
          }
        : {
            ...(value !== undefined && { value }),
            ...(defaultValue !== undefined && { defaultValue }),
          }),
    },
    anchor,
    setAnchor,
  };
}
