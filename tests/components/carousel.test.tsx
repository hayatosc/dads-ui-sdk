import { afterEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import CarouselExample from '../../apps/docs/src/examples/react/carousel';

afterEach(async () => {
  await page.viewport(1280, 900);
});

test('wide carousel uses numbered tabs, a preview button and a cyclic expanded list', async () => {
  await page.viewport(1280, 900);
  const screen = await render(<CarouselExample />);
  const carousel = screen.getByRole('region', { name: '海辺の風景' });
  const tab = (i: number) => carousel.getByRole('tab', { name: `スライド${i}`, exact: true });
  await expect.element(carousel.getByRole('heading', { level: 2 })).toHaveTextContent('海辺の風景');
  await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true');
  await expect.element(tab(1)).toHaveStyle({ borderRadius: '50%', width: '32px' });
  await expect
    .element(carousel.getByRole('tabpanel', { name: 'スライド1' }).getByRole('img'))
    .toHaveAccessibleName('港に浮かぶヨット');
  await carousel.getByRole('button', { name: '次のスライド', exact: true }).click();
  await expect.element(tab(2)).toHaveAttribute('aria-selected', 'true');
  tab(2).element().focus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(tab(3)).toHaveFocus();
  await expect
    .element(carousel.getByRole('tabpanel', { name: 'スライド3' }).getByRole('img'))
    .toHaveAccessibleName('水平線に並ぶ緑の島');
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(tab(1)).toHaveFocus();
  await tab(2).click();
  const all = carousel.getByText('すべてのスライド');
  all.element().focus();
  await userEvent.keyboard('{Enter}');
  expect(carousel.getByRole('tablist').elements()).toHaveLength(0);
  expect(
    carousel.getByRole('button', { name: '次のスライド', exact: true }).elements(),
  ).toHaveLength(0);
  const others = carousel.getByRole('listitem');
  expect(others.elements()).toHaveLength(2);
  await expect.element(others.nth(0).getByRole('img')).toHaveAccessibleName('水平線に並ぶ緑の島');
  await expect.element(others.nth(1).getByRole('img')).toHaveAccessibleName('港に浮かぶヨット');
  all.element().focus();
  await userEvent.keyboard(' ');
  await expect.element(tab(2)).toHaveAttribute('aria-selected', 'true');
});

test('all four numbering keys synchronize focus, selection and the visible slide across both ends', async () => {
  await page.viewport(1400, 900);
  const screen = await render(<CarouselExample />);
  const carousel = screen.getByRole('region', { name: '海辺の風景' });
  const alts = ['港に浮かぶヨット', '川に架かる赤い橋', '水平線に並ぶ緑の島'] as const;
  const tabs = carousel.getByRole('tab');
  tabs.first().element().focus();
  for (const [key, index] of [
    ['ArrowDown', 1],
    ['ArrowUp', 0],
    ['ArrowUp', 2],
    ['ArrowDown', 0],
    ['ArrowLeft', 2],
    ['ArrowRight', 0],
    ['ArrowRight', 1],
    ['ArrowLeft', 0],
  ] as const) {
    await userEvent.keyboard(`{${key}}`);
    await expect.element(tabs.nth(index)).toHaveFocus();
    await expect.element(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    expect(carousel.getByRole('tab', { selected: true }).elements()).toHaveLength(1);
    const panel = carousel.getByRole('tabpanel');
    expect(panel.elements()).toHaveLength(1);
    await expect.element(panel).toHaveAccessibleName(`スライド${index + 1}`);
    await expect.element(panel.getByRole('img')).toHaveAccessibleName(alts[index]);
  }
  const disclosure = carousel.element().querySelector('summary');
  if (!(disclosure instanceof HTMLElement)) throw new Error('Expected the carousel disclosure');
  disclosure.focus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(disclosure).toHaveFocus();
  await expect.element(tabs.first()).toHaveAttribute('aria-selected', 'true');
});

test('container width switches the controls without losing the current slide', async () => {
  await page.viewport(1280, 900);
  const screen = await render(<CarouselExample />);
  const carousel = screen.getByRole('region', { name: '海辺の風景' });
  await carousel.getByRole('tab', { name: 'スライド3' }).click();
  await page.viewport(600, 700);
  await expect.poll(() => carousel.getByRole('tablist').elements()).toHaveLength(0);
  await expect.element(carousel.getByText('3 / 3')).toBeVisible();
  await carousel.getByRole('button', { name: '次のスライド', exact: true }).click();
  const liveImage = carousel.element().querySelector('[aria-live="polite"] img');
  if (!(liveImage instanceof HTMLImageElement)) throw new Error('Expected the active slide image');
  await expect.element(liveImage).toHaveAccessibleName('港に浮かぶヨット');
  await expect.element(carousel.getByText('1 / 3')).toBeVisible();
  await carousel.getByRole('button', { name: '前のスライド', exact: true }).click();
  await expect.element(carousel.getByText('3 / 3')).toBeVisible();
});

test('one key visual remains a plain image link without slide controls', async () => {
  const originalUrl = location.href;
  try {
    const screen = await render(<CarouselExample />);
    const cover = screen.getByRole('region', { name: '海辺の案内' });
    const link = cover.getByRole('link', { name: '波と灯台のイラスト：海辺の風景を見る' });
    expect(cover.getByRole('button').elements()).toHaveLength(0);
    expect(cover.element().querySelectorAll('details')).toHaveLength(0);
    expect(cover.getByRole('tablist').elements()).toHaveLength(0);
    link.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => location.hash).toBe('#seaside-views');
    const target = screen.container.querySelector('#seaside-views');
    if (!(target instanceof HTMLElement)) throw new Error('Expected the seaside-views section');
    await expect.element(target).toBeInViewport();
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
