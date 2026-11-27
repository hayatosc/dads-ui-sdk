import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import BottomNavigation from '@dads-ui/vue/bottom-navigation';
import BottomNavigationExample from '../../vue/examples/bottom-navigation.vue';

const newsItem = { href: '#news', label: 'News' };
const hoursItem = { href: '#hours', label: 'Opening hours' };

test('BottomNavigation names a native navigation list and marks only the matching href', async () => {
  const view = await render(BottomNavigation, {
    props: {
      label: 'Legacy navigation',
      items: [newsItem, hoursItem],
      currentHref: newsItem.href,
      class: ['my-2', { 'text-left': true }],
    },
    attrs: { id: 'legacy-nav', 'data-purpose': 'destinations' },
    slots: {
      icon: ({ item }: { item: { href: string } }) => (item.href === '#news' ? '★' : '◷'),
    },
  });
  const nav = view.getByRole('navigation', { name: 'Legacy navigation' });
  const list = nav.getByRole('list');
  const news = list.getByRole('link', { name: 'News', exact: true });
  const hours = list.getByRole('link', { name: 'Opening hours', exact: true });

  expect(nav.element().tagName).toBe('NAV');
  await expect.element(nav).toHaveAttribute('id', 'legacy-nav');
  await expect.element(nav).toHaveAttribute('data-purpose', 'destinations');
  await expect.element(nav).toHaveClass('dads-bottom-navigation', 'my-2', 'text-left');
  expect(nav.getByRole('listitem').elements()).toHaveLength(2);
  expect(nav.getByRole('menu').elements()).toHaveLength(0);
  await expect.element(news).toHaveAttribute('href', '#news');
  await expect.element(news).toHaveAttribute('aria-current', 'page');
  await expect.element(news).toHaveStyle({ borderTopWidth: '4px', fontWeight: '700' });
  await expect.element(hours).not.toHaveAttribute('aria-current');
  await expect.element(hours).toHaveStyle({ borderTopWidth: '0px' });
  await expect.element(news.getByText('★')).toHaveAttribute('aria-hidden', 'true');
  await expect.element(hours.getByText('◷')).toHaveAttribute('aria-hidden', 'true');

  const hoursElement = hours.element();
  await view.rerender({ items: [hoursItem, newsItem], currentHref: hoursItem.href });
  expect(list.getByRole('link').first().element()).toBe(hoursElement);
  await expect.element(hours).toHaveAttribute('aria-current', 'page');
  await expect.element(news).not.toHaveAttribute('aria-current');

  await view.rerender({ currentHref: '#unknown' });
  expect(nav.element().querySelector('[aria-current]')).toBeNull();
});

test('BottomNavigation fits a mobile viewport in flow and follows native links with Enter', async () => {
  await page.viewport(320, 640);
  const longLabel = 'VeryLongUnbrokenDestinationName'.repeat(3);
  const view = await render({
    render: () =>
      h('div', [
        h('p', 'Content before navigation'),
        h(BottomNavigation, {
          label: 'Legacy navigation',
          items: [{ ...newsItem, label: longLabel }, hoursItem],
          currentHref: newsItem.href,
        }),
        h('h2', { id: 'hours', tabindex: -1 }, 'Opening hours details'),
      ]),
  });
  const nav = view.getByRole('navigation', { name: 'Legacy navigation' });
  const prior = view.getByText('Content before navigation');
  const destination = view.getByRole('heading', { name: 'Opening hours details' });
  const news = nav.getByRole('link', { name: longLabel });
  const hours = nav.getByRole('link', { name: 'Opening hours' });

  await expect.element(nav).toHaveStyle({ position: 'static' });
  await expect.element(news).toHaveStyle({ overflowWrap: 'anywhere' });
  await expect.element(hours).toHaveStyle({ minHeight: '56px' });
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  const navBounds = nav.element().getBoundingClientRect();
  expect(navBounds.top).toBeGreaterThanOrEqual(prior.element().getBoundingClientRect().bottom);
  expect(navBounds.bottom).toBeLessThanOrEqual(destination.element().getBoundingClientRect().top);
  expect(nav.element().querySelector('a > span')).toBeNull();

  for (const link of [news, hours]) {
    await userEvent.tab();
    await expect.element(link).toHaveFocus();
    await expect.element(link).toHaveStyle({
      outlineStyle: 'solid',
      outlineWidth: '4px',
      outlineOffset: '-4px',
    });
  }

  const originalUrl = location.href;
  try {
    await userEvent.keyboard('{Enter}');
    await expect.element(destination).toHaveFocus();
    expect(location.hash).toBe('#hours');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('BottomNavigation example shows the legacy notice and identifies the destination in the URL', async () => {
  const originalUrl = location.href;
  const url = new URL(originalUrl);
  url.searchParams.set('component', 'bottom-navigation');
  url.searchParams.set('section', 'hours');
  history.replaceState(history.state, '', url);
  try {
    const view = await render(BottomNavigationExample);
    await expect
      .element(view.getByText(/非推奨.*上部のナビゲーション.*モバイルメニュー/))
      .toBeVisible();
    await expect.element(view.getByRole('heading', { name: '受付時間' })).toBeVisible();
    const nav = view.getByRole('navigation', { name: '既存サイトのメニュー' });
    const hours = nav.getByRole('link', { name: '受付時間' });
    await expect
      .element(hours)
      .toHaveAttribute('href', '?component=bottom-navigation&section=hours');
    await expect.element(hours).toHaveAttribute('aria-current', 'page');
    const news = nav.getByRole('link', { name: 'お知らせ' });
    await expect.element(news).toHaveAttribute('href', '?component=bottom-navigation');
    await expect.element(news).not.toHaveAttribute('aria-current');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
