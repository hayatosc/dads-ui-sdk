import { expect, test } from 'vitest';
import type { Component } from 'vue';
import { render } from 'vitest-browser-vue';
import { axeViolations, withoutKnown } from '../support/axe';

const examples = import.meta.glob<{ default: Component }>(
  // The docs pages show a demo when one exists and the example otherwise.
  ['../../apps/docs/src/demos/vue/*.vue', '../../apps/docs/src/examples/vue/*.vue'],
  { eager: true },
);

for (const [path, { default: example }] of Object.entries(examples)) {
  const name = path.replace(/^.*\/src\/(demos|examples)\/vue\/(.*)\.vue$/, '$1/$2');
  test(`${name} example has no axe violations`, async () => {
    const view = await render(example);
    expect(withoutKnown(name, await axeViolations(view.container))).toEqual([]);
  });
}
