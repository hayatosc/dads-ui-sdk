import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref } from 'vue';
import { Breadcrumb } from '@dads-ui/vue/breadcrumb';
import BreadcrumbExample from '../../apps/docs/src/examples/vue/breadcrumb.vue';

const home = { href: '#trail-home', label: '案内トップ' };
const forms = { href: '#trail-forms', label: '手続き一覧' };
const current = '転居の届出';

test('BreadcrumbExample trail shows a named, ordered hierarchy with an unlinked current page', async () => {
  const view = await render(BreadcrumbExample, { props: { trailOnly: true } });
  const nav = view.getByRole('navigation', { name: '現在位置' });
  const list = nav.getByRole('list');
  expect(nav.element().tagName).toBe('NAV');
  expect(list.element().tagName).toBe('OL');
  const items = list.getByRole('listitem');
  await expect.element(items).toHaveLength(3);
  const links = nav.getByRole('link');
  await expect.element(links).toHaveLength(2);
  await expect
    .element(items.nth(0).getByRole('link', { name: home.label }))
    .toHaveAttribute('href', '?component=breadcrumb&section=home');
  await expect
    .element(items.nth(1).getByRole('link', { name: forms.label }))
    .toHaveAttribute('href', '?component=breadcrumb&section=forms');
  await expect.element(items.nth(2)).toHaveTextContent(current);
  await expect.element(items.nth(2)).toHaveAttribute('aria-current', 'page');
  expect(nav.element().querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  expect(nav.element().querySelectorAll('[aria-hidden="true"] svg')).toHaveLength(2);
  expect(items.nth(2).element().querySelector('a, [tabindex]')).toBeNull();
});

test('Breadcrumb tabs only to ancestors and Enter navigates to their native destinations', async () => {
  const view = await render(
    defineComponent(() => () => [
      h(Breadcrumb, { ancestors: [home, forms], current }),
      h('button', '次へ'),
      h('h2', { id: 'trail-home', tabindex: -1 }, home.label),
      h('h2', { id: 'trail-forms', tabindex: -1 }, forms.label),
    ]),
  );
  const nav = view.getByRole('navigation');
  const homeLink = nav.getByRole('link', { name: home.label });
  const formsLink = nav.getByRole('link', { name: forms.label });
  const initialUrl = location.href;
  try {
    await userEvent.tab();
    await expect.element(homeLink).toHaveFocus();
    await expect.element(homeLink).toHaveStyle({ outlineWidth: '4px' });
    await userEvent.tab();
    await expect.element(formsLink).toHaveFocus();
    await userEvent.tab();
    await expect.element(view.getByRole('button', { name: '次へ' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe(forms.href);
    await expect.element(view.getByRole('heading', { name: forms.label })).toHaveFocus();
    homeLink.element().focus();
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe(home.href);
    await expect.element(view.getByRole('heading', { name: home.label })).toHaveFocus();
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('Breadcrumb can take its accessible name from an external heading', async () => {
  const view = await render(
    defineComponent(() => () => [
      h('h2', { id: 'case-heading' }, 'Case history'),
      h(Breadcrumb, { ancestors: [home], current, 'aria-labelledby': 'case-heading' }),
    ]),
  );
  const nav = view.getByRole('navigation');
  await expect.element(nav).toHaveAccessibleName('Case history');
  await expect.element(nav).toHaveAttribute('aria-labelledby', 'case-heading');
});

test('Breadcrumb uses a caller aria-label without a generated aria-labelledby', async () => {
  const view = await render(Breadcrumb, {
    props: { ancestors: [home], current },
    attrs: { 'aria-label': 'Case history' },
  });
  const nav = view.getByRole('navigation');
  await expect.element(nav).toHaveAccessibleName('Case history');
  await expect.element(nav).not.toHaveAttribute('aria-labelledby');
});

test('Breadcrumb supports a visible label, caller attrs, scoped content and a current-only trail', async () => {
  const view = await render(Breadcrumb, {
    props: { ancestors: [home], current, label: '手続きの階層', showLabel: true },
    attrs: { id: 'forms-trail', class: ['gap-x-4', { 'text-left': true }] },
    slots: {
      ancestor: ({ ancestor }: { ancestor: typeof home }) => h('strong', ancestor.label),
      current: () => h('em', current),
    },
  });
  const nav = view.getByRole('navigation', { name: '手続きの階層：' });
  await expect.element(nav).toHaveAttribute('id', 'forms-trail');
  await expect.element(nav).toHaveStyle({ columnGap: '16px', textAlign: 'left' });
  const label = nav.getByText('手続きの階層');
  await expect.element(label).toHaveStyle({ position: 'static' });
  await expect.element(nav).toHaveAttribute('aria-labelledby', label.element().id);
  const link = nav.getByRole('link', { name: home.label });
  expect(link.element().querySelector('strong')?.textContent).toBe(home.label);

  await view.rerender({ ancestors: [] });
  await expect.element(nav.getByRole('link')).toHaveLength(0);
  const item = nav.getByRole('listitem');
  await expect.element(item).toHaveAttribute('aria-current', 'page');
  expect(item.element().querySelector('em')?.textContent).toBe(current);
  expect(nav.element().querySelector('svg')).toBeNull();
});

test('Vue breadcrumb marks the ancestor as current after following its link', async () => {
  const originalUrl = location.href;
  history.replaceState(history.state, '', '?component=breadcrumb');
  try {
    const view = await render(
      defineComponent(() => {
        const revision = ref(0);
        return () =>
          h(
            'div',
            {
              onClick: (event: MouseEvent) => {
                const link =
                  event.target instanceof Element ? event.target.closest('a[href]') : null;
                const href = link?.getAttribute('href');
                if (!href?.startsWith('?')) return;
                event.preventDefault();
                history.replaceState(history.state, '', href);
                revision.value++;
              },
            },
            [
              h(BreadcrumbExample, { key: `trail-${revision.value}`, trailOnly: true }),
              h('main', [
                h('h1', 'パンくずリスト'),
                h(BreadcrumbExample, { key: `example-${revision.value}` }),
              ]),
            ],
          );
      }),
    );
    const trail = view.getByRole('navigation', { name: '現在位置', exact: true });
    const main = view.getByRole('main');
    expect(trail.element().querySelector('[aria-current="page"]')?.textContent).toBe('転居の届出');
    expect(main.getByRole('navigation', { name: '現在位置' }).elements()).toHaveLength(0);
    expect(
      trail.element().compareDocumentPosition(main.element()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
    await expect.element(main.getByRole('heading', { level: 1 })).toBeVisible();
    trail.getByRole('link', { name: '手続き一覧', exact: true }).element().focus();
    await userEvent.keyboard('{Enter}');
    expect(location.search).toBe('?component=breadcrumb&section=forms');
    const current = trail.element().querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toBe('手続き一覧');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
