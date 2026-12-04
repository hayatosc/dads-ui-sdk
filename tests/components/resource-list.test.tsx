import { afterEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import ResourceListExample from '../../apps/docs/src/examples/react/resource-list';

afterEach(async () => {
  await page.viewport(1280, 900);
});

test('keeps resource navigation, row selection, and disabled resources distinct', async () => {
  const originalUrl = location.href;
  try {
    const screen = await render(<ResourceListExample />);
    const guides = screen.getByRole('list', { name: '資料一覧' });
    await expect
      .element(guides.getByRole('heading', { name: '手続きの流れ', level: 3 }))
      .toBeVisible();
    const link = guides.getByRole('link', { name: /手続きの流れ/ });
    await expect.element(link).toHaveAccessibleName(/手続きの流れ.*ガイド.*転入時の手順/);
    link.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => location.hash).toBe('#procedure');
    const materials = screen.getByRole('group', { name: '印刷する資料' });
    const check = materials.getByRole('checkbox', { name: '持ち物チェックリスト' });
    const row = materials.getByRole('listitem').filter({ hasText: '持ち物チェックリスト' });
    await expect.element(check).toHaveAccessibleDescription('必要な書類を一覧にしています。');
    expect(row.getByRole('heading').elements()).toHaveLength(0);
    await expect.element(row).toHaveStyle({ borderRadius: '16px' });
    await row.click({ position: { x: 80, y: 8 } }); // Outside the padded control label.
    await expect.element(check).toBeChecked();
    await expect.element(row).toHaveStyle({ backgroundColor: 'rgb(232, 241, 254)' });
    await expect.element(screen.getByRole('status')).toHaveTextContent('印刷対象：1件');
    check.element().focus();
    await userEvent.keyboard(' ');
    await expect.element(check).not.toBeChecked();
    const disabled = materials.getByRole('checkbox', { name: '窓口案内図' });
    await expect.element(disabled).toBeDisabled();
    await expect.element(disabled).toHaveAccessibleDescription('改訂中のため選択できません。');
    const disabledRow = materials.getByRole('listitem').filter({ hasText: '窓口案内図' });
    await expect.element(disabledRow.getByText('改訂中のため選択できません。')).toBeVisible();
    await disabledRow.click({ position: { x: 80, y: 8 } });
    await expect.element(disabled).not.toBeChecked();
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('inline selection responds to the control gutter and title but not supporting text', async () => {
  const screen = await render(<ResourceListExample />);
  const check = screen.getByRole('checkbox', { name: '転入届', exact: true });
  const row = screen.getByRole('listitem').filter({ hasText: '転入届' });
  await expect.element(row.getByRole('button', { name: '転入届の詳細を見る' })).toBeVisible();
  expect(
    row
      .element()
      .querySelectorAll(
        ':is(a[href], button, input) :is(a[href], button, input), label :is(a[href], button)',
      ),
  ).toHaveLength(0);
  await row.getByText('窓口に提出する様式です。').click();
  await expect.element(check).not.toBeChecked();
  check.element().scrollIntoView();
  const rowBounds = row.element().getBoundingClientRect();
  const box = check.element().getBoundingClientRect();
  await row.click({
    position: {
      x: box.left - rowBounds.left - 8,
      y: box.top - rowBounds.top + box.height / 2,
    },
  });
  await expect.element(check).toBeChecked();
  await row.getByText('転入届', { exact: true }).click();
  await expect.element(check).not.toBeChecked();
});

test('long resource metadata wraps without crowding the title or pushing the action offscreen', async () => {
  await page.viewport(320, 740);
  const screen = await render(<ResourceListExample />);
  const row = screen.getByRole('listitem').filter({ hasText: '転入届' });
  const title = row.getByText('転入届', { exact: true });
  const identifier = row.getByText('JP202609APPLICATION0001234587120009876543', { exact: true });
  // Count the actual text lines, not the bounds of a potentially clipped block.
  for (const [text, shouldWrap] of [
    [title, false],
    [identifier, true],
  ] as const) {
    const range = new Range();
    range.selectNodeContents(text.element());
    const lines = Array.from(range.getClientRects(), (rect) => ({
      left: rect.left,
      right: rect.right,
    }));
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length > 1).toBe(shouldWrap);
    expect(lines.every((line) => line.left >= 0 && line.right <= 320)).toBe(true);
  }
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  await row.getByRole('button', { name: '転入届の詳細を見る' }).click();
  await expect.element(row.getByText(/A4判・全2ページ/)).toBeVisible();
  await expect.element(row.getByRole('checkbox')).not.toBeChecked();
});
