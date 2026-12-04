import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import DrawerExample from '../../apps/docs/src/examples/react/drawer';

test('a right drawer blocks the page and restores its keyboard invoker', async () => {
  const screen = await render(
    <>
      <DrawerExample />
      <footer>
        <a href="/">部品の一覧に戻る</a>
      </footer>
    </>,
  );
  const trigger = screen.getByRole('button', { name: '施設案内', exact: true });
  trigger.element().focus();
  await userEvent.keyboard('{Enter}');
  const drawer = screen.getByRole('dialog', { name: '施設案内' });
  const close = drawer.getByRole('button', { name: '閉じる' });
  await expect.element(drawer).toBeVisible();
  expect(drawer.element().matches(':modal')).toBe(true);
  await expect.element(drawer).toHaveStyle({ width: '288px' });
  const body = drawer.element().querySelector(':scope > div:last-child');
  if (!body) throw new Error('Expected drawer body');
  expect(getComputedStyle(body).scrollbarGutter).toBe('stable');
  expect(drawer.element().getBoundingClientRect().right).toBe(document.documentElement.clientWidth);
  await expect.element(close).toHaveFocus();
  const footerLink = screen.container.querySelector('footer a[href="/"]');
  if (!(footerLink instanceof HTMLElement)) throw new Error('Expected footer link');
  footerLink.focus();
  await expect.element(close).toHaveFocus();
  await userEvent.tab();
  await expect.element(drawer.getByRole('link', { name: '開館時間' })).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard(' ');
  await close.click();
  await expect.element(trigger).toHaveFocus();
});

test('Escape unwinds nested modal layers one invoker at a time', async () => {
  const screen = await render(<DrawerExample />);
  const trigger = screen.getByRole('button', { name: '施設案内' });
  await trigger.click();
  const drawer = screen.getByRole('dialog', { name: '施設案内' });
  const detailsTrigger = drawer.getByRole('button', { name: '利用案内を見る' });
  await detailsTrigger.click();
  const details = screen.getByRole('dialog', { name: '利用案内' });
  await expect.element(details.getByRole('heading')).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  expect(document.querySelectorAll('dialog:modal')).toHaveLength(1);
  await expect.element(detailsTrigger).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  expect(document.querySelectorAll('dialog:modal')).toHaveLength(0);
  await expect.element(trigger).toHaveFocus();
});

test('a non-dismissing modal action does not replace the close button', async () => {
  const screen = await render(<DrawerExample />);
  await screen.getByRole('button', { name: '施設案内' }).click();
  const opener = screen.getByRole('button', { name: '利用案内を見る' });
  await opener.click();
  const details = screen.getByRole('dialog', { name: '利用案内' });
  await details.getByRole('button', { name: '受付時間' }).click();
  await expect.element(details.getByText('受付は午後5時までです。')).toBeVisible();
  const close = details.getByRole('button', { name: '閉じる' });
  await expect.element(close).toBeVisible();
  await close.click();
  await expect.element(details).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();
});
