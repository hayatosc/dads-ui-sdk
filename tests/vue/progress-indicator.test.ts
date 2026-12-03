import type { CDPSession } from '@vitest/browser-playwright';
import { expect, test, vi } from 'vitest';
import { cdp } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { nextTick } from 'vue';
import ProgressIndicator from '@dads-ui/vue/progress-indicator';
import ProgressIndicatorExample from '../../app/vue/examples/progress-indicator.vue';

const label = '資料の準備中';
const barSelector = '.dads-progress-indicator__bar';
const percentageSelector = '.dads-progress-indicator__percentage';

test('ProgressIndicator rounds only the printed percentage and distinguishes unknown, zero and complete', async () => {
  const props: { label: string; value?: number | null } = { label };
  const view = await render(ProgressIndicator, { props });
  const progress = view.getByRole('progressbar', { name: label });
  await expect.element(progress).toHaveAttribute('data-indeterminate');
  const root = progress.element();
  expect(root.querySelector('svg')).toHaveAttribute('width', '48');
  expect(root.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  expect(root).toHaveAttribute('aria-valuemin', '0');
  expect(root).toHaveAttribute('aria-valuemax', '100');

  for (const [value, percent, printed] of [
    [99.6, 99.6, 100],
    [100, 100, 100],
    [123, 100, 100],
    [-7, 0, 0],
    [0, 0, 0],
    [0.4, 0.4, 0],
  ] as const) {
    await view.rerender({ value });
    await expect.element(progress).toHaveAttribute('aria-valuenow', String(percent));
    expect(root).toHaveAttribute('aria-valuetext', `${percent}%`);
    expect(root).not.toHaveAttribute('data-indeterminate');
    expect(root).toHaveAttribute(percent === 100 ? 'data-complete' : 'data-progressing');
    expect(root).not.toHaveAttribute(percent === 100 ? 'data-progressing' : 'data-complete');
    expect(getComputedStyle(root).getPropertyValue('--value')).toBe(String(percent));
    expect(root.querySelector(percentageSelector)).toHaveTextContent(`(${printed}%)`);
    expect(root.querySelector(percentageSelector)).toHaveAttribute('aria-hidden', 'true');
    if (value === 99.6) {
      const bar = root.querySelector(barSelector);
      if (!bar) throw new Error('Missing progress ring');
      expect(getComputedStyle(bar).strokeDashoffset).toBe('calc(0.4px)');
    }
  }
  for (const value of [null, NaN, Infinity, -Infinity]) {
    await view.rerender({ value });
    await expect.element(progress).toHaveAttribute('data-indeterminate');
    expect(root).not.toHaveAttribute('aria-valuenow');
    expect(root).not.toHaveAttribute('aria-valuetext');
    expect(root).not.toHaveAttribute('data-complete');
    expect(root).not.toHaveAttribute('data-progressing');
    expect(root.querySelector(percentageSelector)).toBeNull();
    expect(getComputedStyle(root).getPropertyValue('--value')).toBe('');
  }
  await expect.element(view.getByRole('status')).not.toBeInTheDocument();
});

test('ProgressIndicator forwards attrs only to the bar without changing its percentage range', async () => {
  const onClick = vi.fn();
  const view = await render(ProgressIndicator, {
    props: { label, kind: 'linear', layout: 'inlined', value: 75, intent: 'explicit' },
    attrs: {
      id: 'loading-task',
      'data-test-attr': 'preview',
      onClick,
      class: ['text-left'],
      min: 25,
      max: 50,
    },
  });
  const progress = view.getByRole('progressbar', { name: label });
  await expect.element(progress).toHaveAttribute('id', 'loading-task');
  const root = progress.element();
  expect(root).toHaveClass('dads-progress-indicator', 'text-left');
  expect(root).toHaveAttribute('data-test-attr', 'preview');
  await expect.element(view.getByRole('status')).not.toHaveAttribute('id');
  expect(root).toHaveAttribute('aria-valuemin', '0');
  expect(root).toHaveAttribute('aria-valuemax', '100');
  expect(root).toHaveAttribute('aria-valuenow', '75');
  expect(root).toHaveAttribute('aria-valuetext', '75%');
  expect(root).toHaveAttribute('data-progressing');
  expect(root).not.toHaveAttribute('data-complete');
  expect(root.querySelector(percentageSelector)).toHaveTextContent('(75%)');
  expect(root.querySelector('svg')).toHaveAttribute('width', '80');
  const bar = root.querySelector(barSelector);
  if (!bar) throw new Error('Missing linear bar');
  expect(getComputedStyle(bar).strokeDashoffset).toBe('calc(25px)');
  await progress.click();
  expect(onClick).toHaveBeenCalledOnce();
  await view.rerender({ layout: 'stacked-underlay', size: 'lg' });
  expect(root.querySelector('svg')).toHaveAttribute('width', '240');
  await expect.element(progress).toHaveStyle({ borderRadius: '16px' });
});

test('ProgressIndicator renders a static hourglass for an unknown wait', async () => {
  const staticView = await render(ProgressIndicator, {
    props: { label: 'お待ちください', kind: 'static', size: 'sm' },
  });
  const staticProgress = staticView.getByRole('progressbar', { name: 'お待ちください' });
  await expect.element(staticProgress).not.toHaveAttribute('aria-valuenow');
  const graphic = staticProgress.element().querySelector('svg');
  expect(graphic).toHaveClass('dads-progress-indicator__static');
  expect(graphic).toHaveAttribute('width', '24');
  expect(graphic).not.toHaveAttribute('data-indeterminate');
});

test('ProgressIndicator suppresses indeterminate animation when reduced motion is requested', async () => {
  const session: CDPSession = cdp();
  const emulate = (value: string) =>
    session.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value }],
    });
  const props: { label: string; kind?: 'spinner' | 'linear' } = { label };
  const view = await render(ProgressIndicator, { props });
  const progress = view.getByRole('progressbar', { name: label });
  const bar = progress.element().querySelector(barSelector);
  if (!bar) throw new Error('Missing progress ring');
  try {
    await emulate('no-preference');
    expect(getComputedStyle(bar).animationName).toContain('dads-spinner-bar-rotate');
    await emulate('reduce');
    expect(getComputedStyle(bar).animationName).toBe('none');
    await view.rerender({ kind: 'linear' });
    const line = progress.element().querySelector(barSelector);
    if (!line) throw new Error('Missing linear bar');
    expect(getComputedStyle(line).animationName).toBe('none');
  } finally {
    await session.send('Emulation.setEmulatedMedia', { features: [] });
  }
});

test('ProgressIndicator announces explicit operations using current readings, and completes only when inactive', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  try {
    const view = await render(ProgressIndicator, {
      props: { label, active: false, intent: 'explicit' },
    });
    const status = view.getByRole('status').element();
    const advance = async (ms: number) => {
      vi.advanceTimersByTime(ms);
      await nextTick();
    };
    await advance(6000);
    expect(status).toBeEmptyDOMElement();
    await view.rerender({ active: true });
    await advance(99);
    expect(status).toBeEmptyDOMElement();
    await advance(1);
    expect(status).toHaveTextContent('読み込みを開始しました。');
    await advance(1000);
    expect(status).toBeEmptyDOMElement();
    await advance(3900);
    await advance(100);
    expect(status).toHaveTextContent('読み込み中です。');
    await advance(1000);
    expect(status).toBeEmptyDOMElement();

    const ongoing = vi.fn((value: number | null) => `進捗: ${value}%`);
    await view.rerender({
      value: 99.6,
      messages: { start: '開始', end: '完了', ongoing },
    });
    await advance(4000);
    expect(ongoing).toHaveBeenCalledExactlyOnceWith(99.6);
    expect(status).toHaveTextContent('進捗: 99.6%');
    await view.rerender({ value: 100 });
    await advance(1000);
    expect(status).toBeEmptyDOMElement();
    const progress = view.getByRole('progressbar', { name: label });
    expect(progress.element()).toHaveAttribute('data-complete');

    await view.rerender({ active: false });
    expect(progress.query()).toBeNull();
    expect(view.getByRole('status').element()).toBe(status);
    await advance(100);
    expect(status).toHaveTextContent('完了');
    await advance(6000);
    expect(status).toBeEmptyDOMElement();
    expect(ongoing).toHaveBeenCalledTimes(1);

    await view.rerender({ active: true });
    await advance(99);
    await view.rerender({ intent: 'passive' });
    expect(view.getByRole('status').query()).toBeNull();
    await advance(6000);
    expect(ongoing).toHaveBeenCalledTimes(1);

    await view.rerender({ intent: 'explicit' });
    await view.unmount();
    await advance(6000);
    expect(ongoing).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
  }
});

test('ProgressIndicator does not restore an old announcement after finishing in passive mode', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  try {
    const view = await render(ProgressIndicator, { props: { label, intent: 'explicit' } });
    const status = view.getByRole('status');
    vi.advanceTimersByTime(100);
    await nextTick();
    expect(status.element()).toHaveTextContent('読み込みを開始しました。');

    await view.rerender({ intent: 'passive' });
    expect(status.query()).toBeNull();
    await view.rerender({ active: false });
    await view.rerender({ intent: 'explicit' });
    expect(status.element()).toBeEmptyDOMElement();
    vi.advanceTimersByTime(6000);
    await nextTick();
    expect(status.element()).toBeEmptyDOMElement();
  } finally {
    vi.useRealTimers();
  }
});

test('the ProgressIndicator example makes its fractional reading editable', async () => {
  const view = await render(ProgressIndicatorExample);
  const reading = view.getByRole('spinbutton', { name: '進捗率（%）' });
  const progress = view.getByRole('progressbar', { name: label });
  await expect.element(progress).toHaveAttribute('aria-valuenow', '99.6');
  expect(progress.element().querySelector(percentageSelector)).toHaveTextContent('(100%)');
  await reading.fill('');
  await expect.element(progress).not.toHaveAttribute('aria-valuenow');
  await reading.fill('0');
  await expect.element(progress).toHaveAttribute('aria-valuenow', '0');
  await view.getByRole('button', { name: '読み込みを試す' }).click();
  const preview = view.getByRole('progressbar', { name: '読み込み中' });
  await expect.element(preview).toHaveAttribute('data-indeterminate');
  await expect.element(progress).toHaveAttribute('aria-valuenow', '0');
});
