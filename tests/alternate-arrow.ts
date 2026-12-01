import { expect } from 'vitest';

export function expectIgnoredAlternateArrow(tab: Element, key: string) {
  for (const options of [
    {},
    { altKey: true },
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { isComposing: true },
    { keyCode: 229 },
  ]) {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...options,
    });
    const alreadyHandled = Object.keys(options).length === 0;
    if (alreadyHandled) event.preventDefault();
    tab.dispatchEvent(event);
    expect(event.defaultPrevented, JSON.stringify(options)).toBe(alreadyHandled);
    expect(document.activeElement, JSON.stringify(options)).toBe(tab);
    expect(tab.getAttribute('aria-selected'), JSON.stringify(options)).toBe('true');
  }
}
