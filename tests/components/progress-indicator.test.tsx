import { expect, test, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { ProgressIndicator } from '@dads-ui/react/progress-indicator';
import ProgressIndicatorExample from '../../apps/docs/src/examples/react/progress-indicator';

test('rounds only the visible percentage across determinate and indeterminate readings', async () => {
  const indicator = (value: number | null) => (
    <ProgressIndicator label="資料の準備中" value={value} />
  );
  const screen = await render(indicator(99.6));
  const progress = screen.getByRole('progressbar', { name: '資料の準備中' });
  const root = progress.element();
  expect(root.querySelector('svg')).toHaveStyle({ width: '48px' });
  for (const [input, normalized, visible] of [
    [99.6, 99.6, 100],
    [100, 100, 100],
    [123, 100, 100],
    [-7, 0, 0],
    [0, 0, 0],
    [0.4, 0.4, 0],
  ] as const) {
    await screen.rerender(indicator(input));
    await expect.element(progress).toHaveAttribute('aria-valuenow', String(normalized));
    await expect.element(progress).toHaveAttribute('aria-valuetext', `${normalized}%`);
    expect(getComputedStyle(root).getPropertyValue('--value')).toBe(String(normalized));
    await expect
      .element(progress)
      .toHaveAttribute(normalized === 100 ? 'data-complete' : 'data-progressing');
    const percentage = root.querySelector('span[aria-hidden="true"]:has(> span)');
    expect(percentage?.textContent).toBe(`(${visible}%)`);
    expect(percentage).toHaveAttribute('aria-hidden', 'true');
  }
  await screen.rerender(indicator(null));
  await expect.element(progress).toHaveAttribute('data-indeterminate');
  await expect.element(progress).not.toHaveAttribute('aria-valuenow');
  await expect.element(progress).not.toHaveAttribute('aria-valuetext');
  expect(getComputedStyle(root).getPropertyValue('--value')).toBe('');
  expect(root.querySelector('span[aria-hidden="true"]:has(> span)')).toBeNull();
  await screen.rerender(indicator(99.6));
  await expect.element(progress).not.toHaveAttribute('data-indeterminate');
  await expect.element(progress).not.toHaveAttribute('data-complete');
  const bar = root.querySelector('svg [pathLength="100"]');
  if (!bar) throw new Error('Missing progress ring');
  expect(getComputedStyle(bar).strokeDashoffset).toBe('calc(0.4px)');
  expect(screen.getByRole('status').elements()).toHaveLength(0);
});

test('announces fractional progress explicitly and announces completion only when the operation ends', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-09-01T12:00:00Z'));
  await commands.emulateMedia({ reducedMotion: 'reduce' });
  try {
    const screen = await render(<ProgressIndicatorExample />);
    const start = screen.getByRole('button', { name: '読み込みを試す' });
    const status = screen.getByRole('status');
    expect(status.element()).toBeEmptyDOMElement();
    vi.setSystemTime(new Date('2026-09-01T12:01:00Z'));
    start.element().focus();
    await userEvent.keyboard('{Enter}');
    const progress = screen.getByRole('progressbar', { name: '読み込み中' });
    await expect.element(progress).toHaveAttribute('data-indeterminate');
    await expect.element(progress).not.toHaveAttribute('aria-valuenow');
    await expect.element(start).toBeDisabled();
    await expect.element(progress).toHaveStyle({ borderRadius: '16px' });
    expect(progress.element().querySelector('svg')).toHaveStyle({ width: '240px' });
    const bar = progress.element().querySelector('svg [pathLength="100"]');
    if (!bar) throw new Error('Missing linear bar');
    expect(getComputedStyle(bar).animationName).toBe('none');
    await vi.advanceTimersByTimeAsync(200);
    await expect.element(status).toHaveTextContent('読み込みを開始しました。');
    await vi.advanceTimersByTimeAsync(5000);
    await expect.element(progress).toHaveAttribute('aria-valuenow', '99.6');
    await expect.element(progress).toHaveAttribute('data-progressing');
    await expect.element(progress).not.toHaveAttribute('data-complete');
    await expect.element(progress).toMatchTextContent('100%');
    expect(getComputedStyle(bar).strokeDashoffset).toBe('calc(0.4px)');
    await expect.element(status).toHaveTextContent('99.6% 読み込みました。');
    await vi.advanceTimersByTimeAsync(2200);
    await expect.element(progress).toHaveAttribute('aria-valuenow', '100');
    await expect.element(progress).toHaveAttribute('data-complete');
    await expect.element(start).toBeDisabled();
    expect(status.element()).toBeEmptyDOMElement();
    await vi.advanceTimersByTimeAsync(800);
    expect(progress.query()).toBeNull();
    await vi.advanceTimersByTimeAsync(100);
    await expect.element(status).toHaveTextContent('読み込みが完了しました。');
    await expect.element(start).toBeEnabled();
    await vi.advanceTimersByTimeAsync(5000);
    expect(status.element()).toBeEmptyDOMElement();
  } finally {
    vi.useRealTimers();
    await commands.emulateMedia({ reducedMotion: null });
  }
});
