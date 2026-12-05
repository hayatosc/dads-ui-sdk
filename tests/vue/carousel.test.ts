import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import {
  Carousel,
  CarouselSlideContent,
  CarouselSlidePanel,
  type CarouselSlide,
} from '@dads-ui/vue/carousel';
import CarouselExample from '../../apps/docs/src/examples/vue/carousel.vue';
import { expectIgnoredAlternateArrow } from '../alternate-arrow';

const alts = ['港に浮かぶヨット', '川に架かる赤い橋', '水平線に並ぶ緑の島'];

function testSlide(id: string): CarouselSlide {
  return {
    id,
    alt: id,
    src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"/>')}`,
    width: 200,
    height: 100,
  };
}

test('Carousel example does not select a different slide or animate without user input', async () => {
  await page.viewport(1400, 900);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  try {
    const view = await render(CarouselExample);
    const carousel = view.getByRole('region', { name: '海辺の風景' });
    const first = carousel.getByRole('tab', { name: 'スライド1', exact: true });
    const status = carousel.getByRole('status').element();
    const announce = vi.fn();
    const observer = new MutationObserver(announce);
    observer.observe(status, { characterData: true, childList: true, subtree: true });
    try {
      await vi.advanceTimersByTimeAsync(30_000);
      expect(announce).not.toHaveBeenCalled();
      expect(first.element()).toHaveAttribute('aria-selected', 'true');
      expect(carousel.element().getAnimations({ subtree: true })).toHaveLength(0);
    } finally {
      observer.disconnect();
    }
  } finally {
    vi.useRealTimers();
  }
});

test('Vue Carousel ignores handled, modified and IME alternate arrows', async () => {
  await page.viewport(1400, 900);
  const view = await render(Carousel, {
    props: { heading: 'Gallery', slides: ['One', 'Two'].map(testSlide) },
  });
  const first = view.getByRole('tab', { name: 'スライド1', exact: true });
  first.element().focus();
  await expectIgnoredAlternateArrow(first.element(), 'ArrowDown');
});

test('Carousel synchronizes the wide preview, four arrows, focus and named panels', async () => {
  await page.viewport(1400, 900);
  const view = await render(CarouselExample);
  const carousel = view.getByRole('region', { name: '海辺の風景' });
  const heading = carousel.getByRole('heading', { level: 2, name: '海辺の風景' });
  const tabs = carousel.getByRole('tablist', { name: 'スライド選択' });
  const tab = (number: number) => tabs.getByRole('tab', { name: `スライド${number}`, exact: true });
  const status = carousel.getByRole('status');
  const preview = carousel.getByRole('button', { name: '次のスライド', exact: true });
  await expect.element(carousel).toHaveAttribute('aria-labelledby', heading.element().id);
  await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true');
  await expect.element(status).toHaveAttribute('aria-live', 'polite');
  await expect.element(status).toHaveAttribute('aria-atomic', 'true');

  expect(preview.element().querySelector('img')?.alt).toBe('');
  await preview.click();
  await expect.element(preview).toHaveFocus();
  await expect.element(tab(2)).toHaveAttribute('aria-selected', 'true');
  await expect.element(status).toHaveTextContent('スライド2 / 3：川に架かる赤い橋');
  await tab(2).click();
  await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
  await expect.element(tab(2)).toHaveFocus();
  await expect.element(tab(2)).toHaveAttribute('aria-selected', 'true');

  for (const [key, number] of [
    ['ArrowRight', 3],
    ['ArrowRight', 1],
    ['ArrowLeft', 3],
    ['ArrowDown', 1],
    ['ArrowUp', 3],
    ['ArrowUp', 2],
  ] as const) {
    await userEvent.keyboard(`{${key}}`);
    const selected = tab(number);
    const panel = carousel.getByRole('tabpanel', { name: `スライド${number}`, exact: true });
    await expect.element(selected).toHaveFocus();
    await expect.element(selected).toHaveAttribute('aria-selected', 'true');
    expect(tabs.element().querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
    expect(tabs.element().querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    await expect.element(selected).toHaveAttribute('aria-controls', panel.element().id);
    await expect.element(panel).toHaveAttribute('aria-labelledby', selected.element().id);
    expect(carousel.getByRole('tabpanel').elements()).toEqual([panel.element()]);
    const alt = alts[number - 1];
    await expect.element(panel.getByRole('img')).toHaveAccessibleName(alt ?? '');
    await expect.element(status).toHaveTextContent(`スライド${number} / 3：${alt}`);
  }

  const summary = carousel.getByText('すべてのスライド', { exact: true });
  await userEvent.tab();
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(summary).toHaveFocus();
  await expect.element(tab(2)).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{Enter}');
  await expect.element(tabs).not.toBeInTheDocument();
  await expect.element(preview).not.toBeInTheDocument();
  expect(
    carousel
      .getByRole('img')
      .elements()
      .map((image) => image.getAttribute('alt')),
  ).toEqual([alts[1], alts[2], alts[0]]);
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect.element(tab(2)).toHaveAttribute('aria-selected', 'true');
});

test('Carousel keeps its position on a phone, wraps through native controls and expands without overflow', async () => {
  await page.viewport(1400, 900);
  const view = await render(CarouselExample);
  const carousel = view.getByRole('region', { name: '海辺の風景' });
  await carousel.getByRole('tab', { name: 'スライド3' }).click();
  await page.viewport(375, 740);

  await expect.element(carousel.getByRole('tablist')).not.toBeInTheDocument();
  await expect.element(carousel.getByText('3 / 3', { exact: true })).toBeVisible();
  const next = carousel.getByRole('button', { name: '次のスライド', exact: true });
  const previous = carousel.getByRole('button', { name: '前のスライド', exact: true });
  await next.click();
  await expect.element(next).toHaveFocus();
  await expect.element(carousel.getByText('1 / 3', { exact: true })).toBeVisible();
  await expect
    .element(carousel.getByRole('status'))
    .toHaveTextContent('スライド1 / 3：港に浮かぶヨット');
  await expect.element(carousel.getByRole('img')).toHaveAccessibleName(alts[0] ?? '');
  await previous.click();
  await expect.element(previous).toHaveFocus();
  await expect.element(carousel.getByText('3 / 3', { exact: true })).toBeVisible();
  await expect.element(carousel.getByRole('img')).toHaveAccessibleName(alts[2] ?? '');
  await expect.element(next).toBeVisible();
  await expect.element(previous).toBeVisible();
  expect(carousel.element().scrollWidth).toBeLessThanOrEqual(carousel.element().clientWidth);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

  const summary = carousel.getByText('すべてのスライド', { exact: true });
  await summary.click();
  await expect.element(next).not.toBeInTheDocument();
  expect(carousel.getByRole('listitem').elements()).toHaveLength(2);
  expect(carousel.element().scrollWidth).toBeLessThanOrEqual(carousel.element().clientWidth);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

  await summary.click();
  await page.viewport(1400, 900);
  await expect
    .element(carousel.getByRole('tab', { name: 'スライド3' }))
    .toHaveAttribute('aria-selected', 'true');
});

test('Carousel single key visual is a plain link to the example gallery without slide controls', async () => {
  const view = await render(CarouselExample);
  const cover = view.getByRole('region', { name: '海辺の案内' });
  const link = cover.getByRole('link', { name: '波と灯台のイラスト：海辺の風景を見る' });
  await expect.element(cover.getByRole('button')).not.toBeInTheDocument();
  await expect.element(cover.getByRole('status')).not.toBeInTheDocument();
  expect(cover.element().querySelector('details, [role="tablist"]')).toBeNull();
  const url = location.href;
  try {
    await userEvent.tab();
    await expect.element(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#seaside-views');
    expect(document.getElementById('seaside-views')).toContainElement(
      view.getByRole('region', { name: '海辺の風景' }).element(),
    );
  } finally {
    history.replaceState(history.state, '', url);
  }
});

test('CarouselSlidePanel forwards native attributes and listeners to the visible panel', async () => {
  const clickTargets: (EventTarget | null)[] = [];
  const view = await render({
    render: () =>
      h(CarouselSlidePanel, {
        slide: testSlide('Lighthouse'),
        index: 0,
        id: 'featured',
        role: 'region',
        'aria-label': 'Featured slide',
        class: ['min-w-full', { 'text-left': true }],
        onClick: (event: MouseEvent) => clickTargets.push(event.currentTarget),
      }),
  });
  const panel = view.getByRole('region', { name: 'Featured slide' });
  await expect.element(panel).toHaveAttribute('id', 'featured');
  await expect.element(panel).toHaveClass('min-w-full', 'text-left');
  await expect.element(panel).not.toHaveClass('min-w-0');
  await panel.getByRole('img', { name: 'Lighthouse' }).click();
  expect(clickTargets).toEqual([panel.element()]);
});

test('CarouselSlideContent renders an empty URL as non-link content without href', async () => {
  const view = await render(CarouselSlideContent, {
    props: { slide: { ...testSlide('Lighthouse'), href: '' } },
  });
  const image = view.getByRole('img', { name: 'Lighthouse' });
  await expect.element(image).toBeVisible();
  await expect.element(view.getByRole('link')).not.toBeInTheDocument();
  expect(image.element().closest('[href]')).toBeNull();
});

test('Carousel narrow layout uses its custom heading level and preserves selection across keyed updates', async () => {
  await page.viewport(1400, 900);
  const one = testSlide('One');
  const two = testSlide('Two');
  const three = testSlide('Three');
  const view = await render<typeof Carousel>(Carousel, {
    props: {
      slides: [one, two, three],
      heading: 'Gallery',
      headingAs: 'h3',
      layout: 'narrow',
      class: ['text-left'],
    },
    attrs: { id: 'gallery' },
  });
  const carousel = view.getByRole('region', { name: 'Gallery' });
  await expect.element(carousel.getByRole('heading', { level: 3 })).toBeInTheDocument();
  await expect.element(carousel).toHaveAttribute('id', 'gallery');
  await expect.element(carousel).toHaveClass('text-left');
  expect(carousel.element().querySelector('[role="tablist"]')).toBeNull();
  await carousel.getByRole('button', { name: '次のスライド' }).click();
  await expect.element(carousel.getByRole('status')).toHaveTextContent('スライド2 / 3：Two');
  await view.rerender({ slides: [one, three, two] });
  await expect.element(carousel.getByRole('status')).toHaveTextContent('スライド3 / 3：Two');
  await expect.element(carousel.getByRole('img')).toHaveAccessibleName('Two');
  await view.rerender({ slides: [one, three] });
  await expect.element(carousel.getByRole('status')).toHaveTextContent('スライド1 / 2：One');
  await expect.element(carousel.getByRole('img')).toHaveAccessibleName('One');
});

test('Vue carousel example has room for wide navigation on desktop', async () => {
  await page.viewport(1280, 900);
  try {
    const view = await render(CarouselExample);
    const carousel = view.getByRole('region', { name: '海辺の風景' });
    const tabs = carousel.getByRole('tablist', { name: 'スライド選択' });
    await expect.element(tabs).toBeVisible();
    expect(tabs.getByRole('tab').elements()).toHaveLength(3);
    await expect.element(carousel.getByRole('tabpanel', { name: 'スライド1' })).toBeVisible();
    await expect
      .element(carousel.getByRole('button', { name: '次のスライド', exact: true }))
      .toBeVisible();
    await expect
      .element(carousel.getByRole('button', { name: '前のスライド', exact: true }))
      .not.toBeInTheDocument();
  } finally {
    await page.viewport(1280, 900);
  }
});

test('Vue carousel example shows paging without horizontal overflow on a phone', async () => {
  await page.viewport(320, 740);
  try {
    const view = await render(CarouselExample);
    const carousel = view.getByRole('region', { name: '海辺の風景' });
    await expect
      .element(carousel.getByRole('button', { name: '前のスライド', exact: true }))
      .toBeVisible();
    await expect
      .element(carousel.getByRole('button', { name: '次のスライド', exact: true }))
      .toBeVisible();
    await expect.element(carousel.getByRole('tablist')).not.toBeInTheDocument();
    expect(carousel.element().scrollWidth).toBeLessThanOrEqual(carousel.element().clientWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  } finally {
    await page.viewport(1280, 900);
  }
});
