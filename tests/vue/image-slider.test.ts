import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h, onErrorCaptured } from 'vue';
import ImageSlider, { type CarouselSlide } from '@dads-ui/vue/image-slider';
import ImageSliderExample from '../../apps/docs/src/examples/vue/image-slider.vue';

function colorImages(count: number): CarouselSlide[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `color-${index}`,
    alt: `色見本 ${index + 1}`,
    width: 200,
    height: 100,
    src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="hsl(${index * 45} 70% 50%)"/></svg>`)}`,
  }));
}

test.each([2, 6])(
  'ImageSlider navigates every labelled image in both directions at the %i-image limit',
  async (count) => {
    await page.viewport(1400, 900);
    const view = await render(ImageSlider, {
      props: { heading: '色見本', headingAs: 'h3', images: colorImages(count) },
      attrs: { id: 'color-samples', class: 'text-left', style: { width: '64rem' } },
    });
    const gallery = view.getByRole('region', { name: '色見本' });
    const previous = gallery.getByRole('button', { name: '前のスライド', exact: true });
    const next = gallery.getByRole('button', { name: '次のスライド', exact: true });
    const status = gallery.getByRole('status');
    const image = gallery.getByRole('img');
    await expect.element(image).toHaveAttribute('draggable', 'false');
    await expect.element(gallery.getByRole('heading', { level: 3 })).toHaveTextContent('色見本');
    await expect.element(gallery).toHaveAttribute('id', 'color-samples');
    await expect.element(gallery).toHaveClass('text-left');
    expect(gallery.element().querySelector('[role="tablist"]')).toBeNull();
    await expect.element(status).toHaveAttribute('aria-live', 'polite');
    await expect.element(status).toHaveTextContent(`スライド1 / ${count}：色見本 1`);

    for (let number = 1; number <= count; number += 1) {
      await expect.element(image).toHaveAccessibleName(`色見本 ${number}`);
      await next.click();
    }
    await expect.element(image).toHaveAccessibleName('色見本 1');
    await expect.element(status).toHaveTextContent(`スライド1 / ${count}：色見本 1`);
    for (let number = count; number >= 1; number -= 1) {
      await previous.click();
      await expect.element(image).toHaveAccessibleName(`色見本 ${number}`);
    }
  },
);

test.each([0, 1, 7])(
  'ImageSlider rejects %i images rather than switching carousel modes',
  async (count) => {
    const captured = vi.fn<(error: unknown) => void>();
    await render({
      setup() {
        onErrorCaptured((error) => {
          captured(error);
          return false;
        });
        return () => h(ImageSlider, { heading: '色見本', images: colorImages(count) });
      },
    });
    expect(captured).toHaveBeenCalledExactlyOnceWith(
      new RangeError('Provide 2–6 carousel slides, or one key visual with a region label.'),
    );
  },
);

test('ImageSlider example expands in reading order, hides pagination and keeps the current image on collapse', async () => {
  const view = await render(ImageSliderExample);
  const gallery = view.getByRole('region', { name: '花壇の記録' });
  const heading = gallery.getByRole('heading', { level: 2, name: '花壇の記録' });
  const next = gallery.getByRole('button', { name: '次のスライド', exact: true });
  const previous = gallery.getByRole('button', { name: '前のスライド', exact: true });
  const summary = gallery.getByText('すべてのスライド', { exact: true });
  const position = gallery.getByText('2 / 3', { exact: true });
  await expect.element(gallery).toHaveAttribute('aria-labelledby', heading.element().id);
  await expect.element(gallery.getByRole('img')).toHaveAccessibleName('公園の花壇に咲く桃色の花');
  await expect.element(gallery.getByRole('img')).toHaveAttribute('width', '576');
  await expect.element(gallery.getByRole('img')).toHaveAttribute('height', '240');
  await userEvent.tab();
  await expect.element(previous).toHaveFocus();
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(position).toBeVisible();
  await userEvent.tab();
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect.element(next).not.toBeInTheDocument();
  await expect.element(previous).not.toBeInTheDocument();
  await expect.element(position).not.toBeVisible();
  expect(
    gallery
      .getByRole('img')
      .elements()
      .map((image) => image.getAttribute('alt')),
  ).toEqual(['公園の花壇に咲く黄色の花', '公園の花壇に咲く青色の花', '公園の花壇に咲く桃色の花']);
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(position).toBeVisible();
  await expect.element(next).toBeVisible();
  await expect.element(previous).toBeVisible();
  await expect.element(gallery.getByRole('img')).toHaveAccessibleName('公園の花壇に咲く黄色の花');
});

test('ImageSlider example neither advances nor animates without user input', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  try {
    const view = await render(ImageSliderExample);
    const gallery = view.getByRole('region', { name: '花壇の記録' });
    const status = gallery.getByRole('status').element();
    const announce = vi.fn();
    const observer = new MutationObserver(announce);
    observer.observe(status, { characterData: true, childList: true, subtree: true });
    try {
      await vi.advanceTimersByTimeAsync(30_000);
      expect(announce).not.toHaveBeenCalled();
      expect(status).toHaveTextContent('スライド1 / 3：公園の花壇に咲く桃色の花');
      expect(gallery.element().getAnimations({ subtree: true })).toHaveLength(0);
    } finally {
      observer.disconnect();
    }
  } finally {
    vi.useRealTimers();
  }
});
