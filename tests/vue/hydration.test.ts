import { expect, test, vi } from 'vitest';
import { createSSRApp, type Component } from 'vue';
import { renderToString } from 'vue/server-renderer';

// Every documented Vue example must hydrate its own server HTML without a mismatch.
const examples = import.meta.glob<{ default: Component }>(
  '../../apps/docs/src/examples/vue/*.vue',
  { eager: true },
);

for (const [path, { default: example }] of Object.entries(examples)) {
  const name = path.split('/').at(-1)?.replace('.vue', '') ?? path;
  test(`${name} example hydrates without mismatches`, async () => {
    const host = document.createElement('div');
    host.innerHTML = await renderToString(createSSRApp(example));
    document.body.append(host);
    const messages: string[] = [];
    const record = (...args: unknown[]) => messages.push(args.map(String).join(' '));
    const warn = vi.spyOn(console, 'warn').mockImplementation(record);
    const error = vi.spyOn(console, 'error').mockImplementation(record);
    const app = createSSRApp(example);
    try {
      app.mount(host);
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(messages.filter((message) => /hydrat|mismatch/i.test(message))).toEqual([]);
    } finally {
      warn.mockRestore();
      error.mockRestore();
      app.unmount();
      host.remove();
    }
  });
}
