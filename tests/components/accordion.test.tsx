import { expect, test } from 'vitest';
import type { CSSProperties } from 'react';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Accordion } from '@dads-ui/react/accordion';
import AccordionExample from '../../apps/docs/src/examples/react/accordion';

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

test('native heading summaries expand independently and return focus from the content', async () => {
  const { innerWidth: originalWidth, innerHeight: originalHeight } = window;
  const originalUrl = window.location.href;
  try {
    await page.viewport(1280, 720);
    const screen = await render(<AccordionExample />);
    const summaries = Array.from(screen.container.querySelectorAll('summary'));
    const first = summaries.find((el) => el.textContent.includes('図書館カードを作るには'));
    const second = summaries.find((el) => el.textContent.includes('本を返すには'));
    if (!first || !second) throw new Error('Expected two accordion summaries');
    const content = screen.getByText(
      '住所のわかる本人確認書類を持って、貸出カウンターへお越しください。',
    );
    expect(first.querySelector('h2')).toHaveTextContent('図書館カードを作るには');
    await expect.element(content).not.toBeVisible();
    await userEvent.tab();
    await expect.element(first).toHaveFocus();
    await expect.element(first).toHaveStyle({ outlineWidth: '4px' });
    await userEvent.keyboard('{Enter}');
    await expect.element(content).toBeVisible();
    await userEvent.click(second);
    await expect
      .element(screen.getByText('開館中はカウンターへ、閉館後は入口の返却ポストへお返しください。'))
      .toBeVisible();
    await expect.element(content).toBeVisible();
    await screen.getByRole('link', { name: '「図書館カードを作るには」の先頭へ戻る' }).click();
    await expect.element(first).toHaveFocus();
    await userEvent.keyboard('{Space}');
    await expect.element(content).not.toBeVisible();
    await userEvent.tab();
    await expect.element(second).toHaveFocus();
    const icon = first.querySelector(':scope > * > span[aria-hidden="true"]');
    if (!(icon instanceof HTMLElement)) throw new Error('Expected accordion chevron icon');
    await expect.element(icon).toHaveStyle({ width: '32px' });
    await page.viewport(375, 700);
    await expect.element(icon).toHaveStyle({ width: '20px' });
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
    await page.viewport(originalWidth, originalHeight);
  }
});
