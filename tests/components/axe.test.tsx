import type { ComponentType } from 'react';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { axeViolations, withoutKnown } from '../support/axe';

const examples = import.meta.glob<{ default: ComponentType }>(
  // The docs pages show a demo when one exists and the example otherwise.
  ['../../apps/docs/src/demos/react/*.tsx', '../../apps/docs/src/examples/react/*.tsx'],
  { eager: true },
);

for (const [path, { default: Example }] of Object.entries(examples)) {
  const name = path.replace(/^.*\/src\/(demos|examples)\/react\/(.*)\.tsx$/, '$1/$2');
  test(`${name} example has no axe violations`, async () => {
    const screen = await render(<Example />);
    expect(withoutKnown(name, await axeViolations(screen.container))).toEqual([]);
  });
}
