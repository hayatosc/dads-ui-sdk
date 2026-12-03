import { expect, test } from 'vitest';
import type { CSSProperties } from 'react';
import { render } from 'vitest-browser-react';
import { Accordion } from '@dads-ui/react/accordion';

test('each chevron follows its own native disclosure, including when nested', async () => {
  const view = await render(
    <Accordion summary="親" open>
      <Accordion summary="子" headingAs="h3">
        詳細
      </Accordion>
    </Accordion>,
  );
  const chevrons = view.container.querySelectorAll('summary > * > span[aria-hidden="true"]');
  const angles = () => Array.from(chevrons, (el) => getComputedStyle(el).rotate);
  expect(angles()).toEqual(['180deg', 'none']);
  await view.getByText('子', { exact: true }).click();
  expect(angles()).toEqual(['180deg', '180deg']);
  await view.getByText('親', { exact: true }).click();
  expect(angles()[0]).toBe('none');
});

test('a local spacing override scales the chevron without changing a sibling accordion', async () => {
  const localSpace: CSSProperties & { '--dads-space': string } = { '--dads-space': '0.375rem' };
  const view = await render(
    <>
      <Accordion summary="標準">説明</Accordion>
      <div style={localSpace}>
        <Accordion summary="地域版">説明</Accordion>
      </div>
    </>,
  );
  const width = (summary: string) =>
    view
      .getByText(summary, { exact: true })
      .element()
      .querySelector('summary > * > span[aria-hidden="true"]')
      ?.getBoundingClientRect().width;
  const wide = window.matchMedia('(min-width: 48rem)').matches;
  expect(width('標準')).toBe(wide ? 32 : 20);
  expect(width('地域版')).toBe(wide ? 48 : 30);
});
