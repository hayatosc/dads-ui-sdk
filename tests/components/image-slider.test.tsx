import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import ImageSliderExample from '../../apps/docs/src/examples/react/image-slider';
import ImageSliderFixture from '../fixtures/browser/image-slider.fixture';

test('titled image slider wraps, exposes image descriptions and expands in reading order', async () => {
  const screen = await render(<ImageSliderExample />);
  const gallery = screen.getByRole('region', { name: '花壇の記録' });
  await expect.element(gallery.getByRole('heading', { level: 2 })).toHaveTextContent('花壇の記録');
  const previous = gallery.getByRole('button', { name: '前のスライド', exact: true });
  const next = gallery.getByRole('button', { name: '次のスライド', exact: true });
  const currentImage = () => {
    const img = gallery.element().querySelector('[aria-live="polite"][aria-atomic="true"] img');
    if (!(img instanceof HTMLImageElement)) throw new Error('Expected the current slide image');
    return img;
  };
  await expect.element(currentImage()).toHaveAccessibleName('公園の花壇に咲く桃色の花');
  await expect.element(currentImage()).toHaveAttribute('draggable', 'false');
  expect(gallery.getByRole('tablist').elements()).toHaveLength(0);
  await expect.element(previous).toHaveStyle({ width: '24px' });
  previous.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(currentImage()).toHaveAccessibleName('公園の花壇に咲く青色の花');
  await expect.element(gallery.getByText('3 / 3')).toBeVisible();
  next.element().focus();
  await userEvent.keyboard(' ');
  await expect.element(gallery.getByText('1 / 3')).toBeVisible();
  await next.click();
  const all = gallery.getByText('すべてのスライド');
  await all.click();
  await expect.element(next).not.toBeInTheDocument();
  await expect.element(previous).not.toBeInTheDocument();
  await expect.element(currentImage()).toHaveAccessibleName('公園の花壇に咲く黄色の花');
  expect(gallery.getByRole('list').getByRole('img').elements()).toHaveLength(2);
  await expect
    .element(gallery.getByRole('listitem').nth(0).getByRole('img'))
    .toHaveAccessibleName('公園の花壇に咲く青色の花');
  await expect
    .element(gallery.getByRole('listitem').nth(1).getByRole('img'))
    .toHaveAccessibleName('公園の花壇に咲く桃色の花');
  all.element().focus();
  await userEvent.keyboard(' ');
  await expect.element(gallery.getByText('2 / 3')).toBeVisible();
  expect(gallery.getByRole('img').elements()).toHaveLength(1);
});

test('wide article slots retain the narrow controls and dragging does not advance', async () => {
  const screen = await render(<ImageSliderExample />);
  const gallery = screen.getByRole('region', { name: '花壇の記録' });
  const element = gallery.element();
  if (!(element instanceof HTMLElement)) throw new Error('Expected an HTML region element');
  element.style.width = '64rem';
  expect(getComputedStyle(element).width).toBe('1024px');
  await expect.element(gallery.getByRole('button', { name: '前のスライド' })).toBeVisible();
  expect(gallery.getByRole('tablist').elements()).toHaveLength(0);
  const image = gallery.getByRole('img', { name: '公園の花壇に咲く桃色の花' });
  await userEvent.dragAndDrop(image, image, {
    sourcePosition: { x: 180, y: 60 },
    targetPosition: { x: 60, y: 60 },
  });
  await expect.element(gallery.getByText('1 / 3')).toBeVisible();
  await expect.element(image).toBeVisible();
});

for (const colors of [
  ['赤', '青'],
  ['赤', '青', '黄', '緑', '紫', '橙'],
]) {
  test(`both directions reach every labelled image at the ${colors.length}-image boundary`, async () => {
    const screen = await render(<ImageSliderFixture />);
    const gallery = screen.getByRole('region', { name: `${colors.length}色の見本` });
    const current = gallery.getByRole('img');
    const next = gallery.getByRole('button', { name: '次のスライド' });
    const previous = gallery.getByRole('button', { name: '前のスライド' });
    for (const color of colors) {
      await expect.element(current).toHaveAccessibleName(`色見本：${color}`);
      await next.click();
    }
    await expect.element(current).toHaveAccessibleName('色見本：赤');
    for (const color of colors.toReversed()) {
      await previous.click();
      await expect.element(current).toHaveAccessibleName(`色見本：${color}`);
    }
  });
}
