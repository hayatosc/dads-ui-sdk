import type { ComponentType } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server.browser';
import { expect, test, vi } from 'vitest';

// Every documented React example must hydrate its own server HTML without a mismatch.
const examples = import.meta.glob<{ default: ComponentType }>(
  '../../apps/docs/src/examples/react/*.tsx',
  { eager: true },
);

for (const [path, { default: Example }] of Object.entries(examples)) {
  const name = path.split('/').at(-1)?.replace('.tsx', '') ?? path;
  test(`${name} example hydrates without mismatches`, async () => {
    const host = document.createElement('div');
    host.innerHTML = renderToString(<Example />);
    document.body.append(host);
    const messages: string[] = [];
    const record = (...args: unknown[]) => messages.push(args.map(String).join(' '));
    const error = vi.spyOn(console, 'error').mockImplementation(record);
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      root = hydrateRoot(host, <Example />, {
        onRecoverableError: (cause) => messages.push(`recoverable: ${String(cause)}`),
      });
      // Hydration and its effects run in scheduler tasks after hydrateRoot returns.
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(messages.map((message) => message.slice(0, 300))).toEqual([]);
    } finally {
      error.mockRestore();
      root?.unmount();
      host.remove();
    }
  });
}
