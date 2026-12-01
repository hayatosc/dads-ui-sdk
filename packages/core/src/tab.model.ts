import { isComposing } from '@ui-sdk/core';

export function firstEnabledTabValue(items: readonly { value: string; disabled?: boolean }[]) {
  return items.find((item) => !item.disabled)?.value ?? null;
}

export function serviceTabValue(items: readonly { value: string }[], selected: string | undefined) {
  return items.some(({ value }) => value === selected) ? selected : items[0]?.value;
}

export function alternateTabEventStep(
  event: {
    key: string;
    defaultPrevented: boolean;
    altKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
    isComposing?: boolean;
    keyCode?: number;
    nativeEvent?: { isComposing?: boolean; keyCode?: number };
  },
  vertical: boolean,
  readRTL: () => boolean,
) {
  if (
    event.defaultPrevented ||
    isComposing(event.nativeEvent ?? event) ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return undefined;
  const rtl = vertical && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') && readRTL();
  return alternateTabStep(event.key, vertical, rtl);
}

export function alternateTabStep(key: string, vertical: boolean, rtl: boolean): -1 | 1 | undefined {
  if (vertical && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    return (key === 'ArrowLeft') === rtl ? 1 : -1;
  }
  if (!vertical) {
    if (key === 'ArrowUp') return -1;
    if (key === 'ArrowDown') return 1;
  }
}

export function alternateTabIndex(index: number, step: -1 | 1, count: number, loop: boolean) {
  return loop ? (index + step + count) % count : index + step;
}
