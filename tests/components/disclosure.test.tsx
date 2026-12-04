import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import DisclosureExample from '../../apps/docs/src/examples/react/disclosure';

test('details reveals supplementary information and supports keyboard return and collapse', async () => {
  const originalUrl = window.location.href;
  try {
    const screen = await render(
      <>
        <DisclosureExample />
        <a href="#after">部品の一覧に戻る</a>
      </>,
    );
    const summary = Array.from(screen.container.querySelectorAll('details > summary')).find((el) =>
      el.textContent.includes('資料の形式について'),
    );
    if (!(summary instanceof HTMLElement)) throw new Error('Expected disclosure summary');
    const content = screen.getByText('大きな文字で印刷した資料もご用意しています。');
    await expect.element(summary).toBeVisible();
    await expect.element(content).not.toBeVisible();
    await userEvent.tab();
    await expect.element(summary).toHaveFocus();
    await expect.element(summary).toHaveStyle({ outlineWidth: '4px', columnGap: '8px' });
    await userEvent.keyboard('{Space}');
    await expect.element(content).toBeVisible();
    const icon = summary.querySelector('svg');
    if (!icon) throw new Error('Expected disclosure chevron icon');
    await expect.element(icon).toHaveStyle({ rotate: '180deg' });
    await userEvent.tab();
    const back = screen.getByRole('link', { name: '「資料の形式について」の先頭へ戻る' });
    await expect.element(back).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(summary).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(content).not.toBeVisible();
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: '部品の一覧に戻る' })).toHaveFocus();
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
