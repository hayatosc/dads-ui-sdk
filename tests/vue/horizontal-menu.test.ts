import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import { HorizontalMenu } from '@dads-ui/vue/horizontal-menu';
import HorizontalMenuExample from '../../apps/docs/src/examples/vue/horizontal-menu.vue';

const items = [
  { label: 'Service contact information', href: '#contact' },
  {
    id: 'applications',
    label: 'Application procedures',
    links: [{ label: 'Application forms', href: '#forms' }],
  },
  { label: 'Opening hours', href: '#hours' },
];

test('HorizontalMenu forwards landmark attrs and updates the current page without matching partial hrefs', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(HorizontalMenu, {
    props: {
      label: 'Services',
      items,
      currentHref: '#contact',
      class: ['mt-8', { 'text-left': true }],
    },
    attrs: {
      id: 'services',
      onClick: (event: MouseEvent) => {
        event.preventDefault();
        targets.push(event.currentTarget);
      },
    },
  });
  const nav = view.getByRole('navigation', { name: 'Services' });
  const contact = nav.getByRole('link', { name: 'Service contact information' });
  expect(nav.element().tagName).toBe('NAV');
  await expect.element(nav).toHaveAttribute('id', 'services');
  await expect.element(nav).toHaveClass('mt-8', 'text-left');
  await expect.element(contact).toHaveAttribute('aria-current', 'page');
  expect(getComputedStyle(contact.element(), '::after').borderBottomWidth).toBe('4px');
  await contact.click();
  expect(targets).toEqual([nav.element()]);

  await view.rerender({ currentHref: '#hours' });
  await expect.element(contact).not.toHaveAttribute('aria-current');
  await expect
    .element(nav.getByRole('link', { name: 'Opening hours' }))
    .toHaveAttribute('aria-current', 'page');
  await view.rerender({ currentHref: '#form' });
  expect(nav.element().querySelector('[aria-current]')).toBeNull();
});

test('HorizontalMenu example marks an active submenu and keeps disclosure links reachable and dismissible', async () => {
  const originalUrl = window.location.href;
  const url = new URL(originalUrl);
  url.searchParams.set('section', 'forms');
  window.history.replaceState(window.history.state, '', url);
  const view = await render(() =>
    h('div', [
      h(HorizontalMenuExample),
      h('button', { class: 'mt-32', type: 'button' }, 'Outside the menu'),
    ]),
  ).finally(() => {
    window.history.replaceState(window.history.state, '', originalUrl);
  });

  const nav = view.getByRole('navigation', { name: 'サイト内メニュー' });
  const home = nav.getByRole('link', { name: '利用案内', exact: true });
  const trigger = nav.getByRole('button', { name: '手続き' });
  const forms = nav.getByRole('link', { name: '申請書の一覧' });
  const desks = nav.getByRole('link', { name: '相談窓口' });
  const heading = view.getByRole('heading', { name: '申請書の一覧' });
  await expect.element(heading).toBeVisible();
  await expect.element(home).toHaveAttribute('href', '?component=horizontal-menu');
  await expect.element(home).not.toHaveAttribute('aria-current');
  expect(home.element().querySelector('[aria-hidden="true"] svg')).not.toBeNull();
  await expect.element(trigger).toHaveAttribute('aria-current', 'location');
  expect(getComputedStyle(trigger.element(), '::after').borderBottomWidth).toBe('4px');

  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  try {
    await trigger.hover();
    // Stay over the trigger past the SDK's 50 ms initial hover delay.
    await vi.advanceTimersByTimeAsync(100);
  } finally {
    vi.useRealTimers();
  }
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(forms).not.toBeInTheDocument();
  await userEvent.tab();
  await expect.element(home).toHaveFocus();
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await expect.element(trigger).toHaveStyle({ outlineWidth: '4px', outlineStyle: 'solid' });
  await userEvent.keyboard('{Enter}');
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect.element(forms).toHaveAttribute('aria-current', 'page');
  await expect.element(forms).toHaveAttribute('href', '?component=horizontal-menu&section=forms');
  await expect.element(forms).toHaveStyle({ fontWeight: '700' });
  await expect.element(desks).not.toHaveAttribute('aria-current');
  await userEvent.tab();
  await expect.element(forms).toHaveFocus();
  await userEvent.tab();
  await expect.element(desks).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(forms).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();

  await userEvent.keyboard('{ArrowDown}');
  await expect.element(forms).toHaveFocus();
  await view.getByRole('button', { name: 'Outside the menu' }).click();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('HorizontalMenu wraps at narrow widths, fits the open panel, and follows a native link by keyboard', async () => {
  await page.viewport(900, 740);
  const view = await render(() =>
    h('div', { class: 'px-6' }, [
      h(HorizontalMenu, { label: 'Services', items, currentHref: '#contact' }),
      h('h2', { id: 'contact', tabindex: -1 }, 'Contact details'),
    ]),
  );
  const nav = view.getByRole('navigation', { name: 'Services' });
  const contact = nav.getByRole('link', { name: 'Service contact information' });
  const trigger = nav.getByRole('button', { name: 'Application procedures' });
  const hours = nav.getByRole('link', { name: 'Opening hours' });
  const top = (element: Element) => element.getBoundingClientRect().top;
  expect(top(trigger.element())).toBe(top(contact.element()));
  expect(top(hours.element())).toBe(top(contact.element()));

  await page.viewport(320, 740);
  expect(top(trigger.element())).toBeGreaterThan(top(contact.element()));
  expect(view.getByRole('navigation').elements()).toHaveLength(1);
  await trigger.click();
  const forms = nav.getByRole('link', { name: 'Application forms' });
  await expect.element(forms).toBeInViewport({ ratio: 1 });
  const panel = forms.element().closest('[data-open]:has(a)');
  expect(panel?.id).toBe(trigger.element().getAttribute('aria-controls'));
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  await trigger.click();
  await expect.element(forms).not.toBeInTheDocument();

  await userEvent.tab();
  await expect.element(hours).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(trigger).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(contact).toHaveFocus();
  await expect.element(contact).toHaveStyle({ outlineStyle: 'solid', outlineWidth: '4px' });
  const originalUrl = window.location.href;
  try {
    await userEvent.keyboard('{Enter}');
    await expect.element(view.getByRole('heading', { name: 'Contact details' })).toHaveFocus();
    expect(window.location.hash).toBe('#contact');
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});

test('HorizontalMenu follows a grouped link by keyboard and closes its panel', async () => {
  const view = await render(() =>
    h('div', [
      h(HorizontalMenu, { label: 'Services', items }),
      h('h2', { id: 'forms', tabindex: -1 }, 'Application forms details'),
    ]),
  );
  const nav = view.getByRole('navigation', { name: 'Services' });
  const trigger = nav.getByRole('button', { name: 'Application procedures' });
  const forms = nav.getByRole('link', { name: 'Application forms' });

  await userEvent.tab();
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
  await userEvent.tab();
  await expect.element(forms).toHaveFocus();

  const originalUrl = window.location.href;
  try {
    await userEvent.keyboard('{Enter}');
    await expect
      .element(view.getByRole('heading', { name: 'Application forms details' }))
      .toHaveFocus();
    expect(window.location.hash).toBe('#forms');
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.element(forms).not.toBeInTheDocument();
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
