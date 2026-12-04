import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import NoticeBlockExample from '../../apps/docs/src/examples/react/notice-block';
import { NoticeBlock } from '@dads-ui/react/notice-block';

test('relates supplemental examples to the field and discloses extra guidance', async () => {
  const screen = await render(<NoticeBlockExample />);
  const note = screen.getByRole('note', { name: /記入例/ });
  await expect
    .element(note)
    .toHaveStyle({ borderLeftWidth: '5px', backgroundColor: 'rgb(240, 249, 255)' });
  await expect
    .element(screen.getByRole('textbox', { name: '電話番号' }))
    .toHaveAccessibleDescription(/03-1234-5678/);
  const trigger = note.getByText('内線がある場合の例', { exact: true });
  const extra = note.getByText('03-1234-5678（内線123）', { exact: true });
  await expect.element(extra).not.toBeVisible();
  trigger.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(extra).toBeVisible();
  await userEvent.keyboard(' ');
  await expect.element(extra).not.toBeVisible();
});

test('headingless help can be collapsed without hiding the required format', async () => {
  const screen = await render(
    <>
      <label>
        受付番号（必須）
        <input required aria-describedby="number-format" />
      </label>
      <p id="number-format">6桁の数字を入力してください。</p>
      <NoticeBlock>
        <details>
          <summary>受付番号の確認方法</summary>
          <p>通知書の右上に記載されています。</p>
        </details>
      </NoticeBlock>
    </>,
  );
  const note = screen.getByRole('note', { name: '', exact: true });
  await expect
    .element(note)
    .toHaveStyle({ borderLeftWidth: '1px', backgroundColor: 'rgb(255, 255, 255)' });
  const summary = note.getByText('受付番号の確認方法');
  const help = note.getByText('通知書の右上に記載されています。');
  const format = screen.getByText('6桁の数字を入力してください。');
  await expect
    .element(screen.getByRole('textbox', { name: '受付番号（必須）' }))
    .toHaveAccessibleDescription('6桁の数字を入力してください。');
  await expect.element(format).toBeVisible();
  await expect.element(help).not.toBeVisible();
  summary.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(help).toBeVisible();
  await userEvent.keyboard('{Enter}');
  await expect.element(help).not.toBeVisible();
  await expect.element(format).toBeVisible();
});
