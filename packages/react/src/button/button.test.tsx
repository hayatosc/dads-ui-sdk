// DADS contract for Button. These checks describe accessibility and design-system rules,
// not implementation details: keep them passing when you edit the installed component.
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { pointerTargetHeight, textContrast } from '@dads-ui/testing';
import { Button, ButtonLink } from './button';

const appearances = ['solid-fill', 'outline', 'text'] as const;

test('defaults to a non-submitting button so it never submits a form by accident', async () => {
  const submit = vi.fn((event: SubmitEvent) => event.preventDefault());
  const screen = await render(
    <form onSubmit={(event) => submit(event.nativeEvent)}>
      <Button>下書きを保存</Button>
    </form>,
  );
  const button = screen.getByRole('button', { name: '下書きを保存' });
  await expect.element(button).toHaveAttribute('type', 'button');
  await button.click();
  expect(submit).not.toHaveBeenCalled();
});

test('every variant keeps text at WCAG AA contrast (4.5:1) against its background', async () => {
  for (const variant of appearances) {
    const screen = await render(<Button variant={variant}>{variant}</Button>);
    const button = screen.getByRole('button', { name: variant });
    expect(textContrast(button.element()), variant).toBeGreaterThanOrEqual(4.5);
    await screen.unmount();
  }
});

test('each size keeps its DADS height and a pointer target of at least 44px', async () => {
  for (const [size, height] of [
    ['lg', 56],
    ['md', 48],
    ['sm', 36],
    ['xs', 28],
  ] as const) {
    const screen = await render(<Button size={size}>{size}</Button>);
    const button = screen.getByRole('button', { name: size }).element();
    expect(button.getBoundingClientRect().height, size).toBe(height);
    expect(pointerTargetHeight(button), size).toBeGreaterThanOrEqual(44);
    await screen.unmount();
  }
});

test('Enter and Space activate the focused button, which shows the DADS focus ring', async () => {
  const activate = vi.fn();
  const screen = await render(<Button onClick={activate}>保存</Button>);
  const button = screen.getByRole('button', { name: '保存' });
  await userEvent.tab();
  await expect.element(button).toHaveFocus();
  await expect.element(button).toHaveStyle({
    outlineStyle: 'solid',
    outlineWidth: '4px',
    outlineColor: 'rgb(0, 0, 0)',
  });
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  expect(activate).toHaveBeenCalledTimes(2);
});

test('an aria-disabled button stays focusable but neither activates nor submits', async () => {
  const activate = vi.fn();
  const submit = vi.fn((event: SubmitEvent) => event.preventDefault());
  const screen = await render(
    <form onSubmit={(event) => submit(event.nativeEvent)}>
      <Button type="submit" aria-disabled="true" onClick={activate}>
        申請を送信
      </Button>
    </form>,
  );
  const button = screen.getByRole('button', { name: '申請を送信' });
  await userEvent.tab();
  await expect.element(button).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  await button.click({ force: true });
  expect(activate).not.toHaveBeenCalled();
  expect(submit).not.toHaveBeenCalled();
});

test('an aria-disabled ButtonLink stays in the tab order without a destination', async () => {
  const activate = vi.fn();
  const screen = await render(
    <ButtonLink href="#preview" aria-disabled="true" onClick={activate}>
      保存してプレビュー
    </ButtonLink>,
  );
  const link = screen.getByRole('link', { name: '保存してプレビュー' });
  await expect.element(link).not.toHaveAttribute('href');
  const before = location.href;
  await userEvent.tab();
  await expect.element(link).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await link.click({ force: true });
  expect(activate).not.toHaveBeenCalled();
  expect(location.href).toBe(before);
});
