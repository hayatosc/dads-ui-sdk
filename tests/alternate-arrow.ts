import { expect } from 'vitest';

export async function expectIgnoredAlternateArrow(tab: Element, key: string) {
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
    const scenario = alreadyHandled ? 'already handled' : JSON.stringify(options);
    expect(event.defaultPrevented, scenario).toBe(alreadyHandled);
    // Vue moves focus after its render, so a synchronous check can miss a regression.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(document.activeElement, scenario).toBe(tab);
    expect(tab.getAttribute('aria-selected'), scenario).toBe('true');
  }
}
