import type { ReactNode } from 'react';
import { page, type LocatorSelectors } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { createApp, type VNodeChild } from 'vue';

export type Scope = LocatorSelectors & { container: HTMLElement };

/** Runs one scenario against the React and the Vue adapter, one after the other. */
export async function inBoth(
  react: ReactNode,
  vue: () => VNodeChild,
  scenario: (scope: Scope, framework: 'react' | 'vue') => Promise<void>,
) {
  const reactScreen = await render(<>{react}</>);
  await scenario(reactScreen, 'react');
  await reactScreen.unmount();
  // vitest-browser-vue and vitest-browser-react declare conflicting page.render types.
  const container = document.body.appendChild(document.createElement('div'));
  // elementLocator would match the container by its text, which the scenarios change.
  container.dataset.testid = 'vue-parity';
  const app = createApp({ render: vue });
  app.mount(container);
  try {
    await scenario(Object.assign(page.getByTestId('vue-parity'), { container }), 'vue');
  } finally {
    app.unmount();
    container.remove();
  }
}
