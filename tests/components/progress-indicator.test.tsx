import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { ProgressIndicator } from '@dads-ui/react/progress-indicator';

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
    const percentage = root.querySelector('.dads-progress-indicator__percentage');
    expect(percentage?.textContent).toBe(`(${visible}%)`);
    expect(percentage).toHaveAttribute('aria-hidden', 'true');
  }
  await screen.rerender(indicator(null));
  await expect.element(progress).toHaveAttribute('data-indeterminate');
  await expect.element(progress).not.toHaveAttribute('aria-valuenow');
  await expect.element(progress).not.toHaveAttribute('aria-valuetext');
  expect(getComputedStyle(root).getPropertyValue('--value')).toBe('');
  expect(root.querySelector('.dads-progress-indicator__percentage')).toBeNull();
  await screen.rerender(indicator(99.6));
  await expect.element(progress).not.toHaveAttribute('data-indeterminate');
  await expect.element(progress).not.toHaveAttribute('data-complete');
  const bar = root.querySelector('.dads-progress-indicator__bar');
  if (!bar) throw new Error('Missing progress ring');
  expect(getComputedStyle(bar).strokeDashoffset).toBe('calc(0.4px)');
  expect(screen.getByRole('status').elements()).toHaveLength(0);
});
