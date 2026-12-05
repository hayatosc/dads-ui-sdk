import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { KeepAlive, h, nextTick, shallowRef } from 'vue';
import { MenuList, MenuListButton, MenuListDisclosure, MenuListLink } from '@dads-ui/vue/menu-list';
import MenuListExample from '../../apps/docs/src/examples/vue/menu-list.vue';
import MenuListDisclosureModel from './MenuListDisclosureModel.vue';

test('the public menu-list name preserves KeepAlive include matching', async () => {
  const show = shallowRef(true);
  const view = await render({
    render: () => h(KeepAlive, { include: 'menu-list' }, () => (show.value ? h(MenuList) : null)),
  });
  const original = view.getByRole('list').element();
  show.value = false;
  await nextTick();
  expect(original.isConnected).toBe(false);
  show.value = true;
  await nextTick();
  expect(view.getByRole('list').element()).toBe(original);
});

test('MenuList keeps links and disclosure controls in reading order', async () => {
  const view = await render({
    render: () => h('div', [h(MenuListExample), h('button', '次へ')]),
  });
  const nav = view.getByRole('navigation', { name: 'デザインシステムの資料' });
  const current = nav.getByRole('link', { name: 'メニューリストの使用例' });
  const branch = nav.getByRole('button', { name: '公式ガイド' });
  const first = nav.getByText('概要', { exact: true });
  const second = nav.getByText('使い方', { exact: true });
  const next = view.getByRole('button', { name: '次へ' });
  const panel = document.getElementById(branch.element().getAttribute('aria-controls') ?? '');

  expect(panel?.tagName).toBe('UL');
  expect(panel?.parentElement?.tagName).toBe('LI');
  expect(branch.element().nextElementSibling).toBe(panel);
  await expect.element(current).toHaveAttribute('href', '?component=menu-list');
  await expect.element(current).toHaveAttribute('aria-current', 'page');
  await expect.element(current).not.toHaveAttribute('aria-expanded');
  await expect.element(current).toHaveStyle({ fontWeight: '700', minHeight: '44px' });
  await expect.element(branch).toHaveAttribute('aria-expanded', 'false');
  await expect.element(branch).not.toHaveAttribute('aria-current');
  expect(panel).toHaveAttribute('hidden');
  await expect.element(first).not.toBeVisible();

  await userEvent.tab();
  await expect.element(current).toHaveFocus();
  await userEvent.tab();
  await expect.element(branch).toHaveFocus();
  await expect.element(branch).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard('{Enter}');
  await expect.element(branch).toHaveAttribute('aria-expanded', 'true');
  await expect.element(branch).toHaveAttribute('data-expanded', '');
  expect(panel).not.toHaveAttribute('hidden');
  await expect.element(branch).toHaveFocus();
  await expect
    .element(first)
    .toHaveAttribute('href', 'https://design.digital.go.jp/dads/components/menu-list/');
  await expect.element(first).toHaveStyle({ marginLeft: '16px' });
  await userEvent.tab();
  await expect.element(first).toHaveFocus();
  await userEvent.tab();
  await expect.element(second).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.tab({ shift: true });
  await userEvent.keyboard(' ');
  await expect.element(branch).toHaveAttribute('aria-expanded', 'false');
  await expect.element(branch).not.toHaveAttribute('data-expanded');
  await expect.element(branch).toHaveFocus();
  await expect.element(first).not.toBeVisible();
});

test('MenuListLink and MenuListButton preserve native navigation, commands and box/small styling', async () => {
  const current = shallowRef<'page' | 'false' | false | undefined>('page');
  const activate = vi.fn();
  const submit = vi.fn();
  const view = await render({
    render: () =>
      h(
        'form',
        {
          onSubmit: (event: SubmitEvent) => {
            event.preventDefault();
            submit();
          },
        },
        [
          h(
            MenuList,
            { id: 'actions', indent: 2, style: { '--menu-list-indentation': 9, marginTop: '4px' } },
            () => [
              h(
                'li',
                h(
                  MenuListLink,
                  {
                    href: '#menu-list-target',
                    variant: 'box',
                    size: 'small',
                    'aria-current': current.value,
                    target: '_self',
                    class: ['rounded-none', { 'text-right': true }],
                  },
                  () => 'Details',
                ),
              ),
              h(
                'li',
                h(
                  MenuListButton,
                  { variant: 'box', size: 'small', onClick: activate },
                  () => 'Refresh',
                ),
              ),
              h(
                'li',
                h(MenuListButton, { disabled: true, onClick: activate }, () => 'Disabled'),
              ),
            ],
          ),
          h('p', { id: 'menu-list-target', tabindex: -1 }, 'Destination'),
        ],
      ),
  });
  const list = view.getByRole('list');
  const link = view.getByRole('link', { name: 'Details' });
  const button = view.getByRole('button', { name: 'Refresh' });
  const disabled = view.getByRole('button', { name: 'Disabled' });
  await expect.element(list).toHaveAttribute('id', 'actions');
  await expect.element(list).toHaveStyle({ marginTop: '4px' });
  await expect.element(link).toHaveAttribute('target', '_self');
  await expect.element(link).toHaveAttribute('data-current', '');
  for (const row of [link, button]) {
    await expect.element(row).toHaveAttribute('data-type', 'box');
    await expect.element(row).toHaveAttribute('data-size', 'small');
    await expect
      .element(row)
      .toHaveStyle({ minHeight: '36px', paddingLeft: '48px', borderRadius: '0px' });
  }
  await expect.element(link).toHaveStyle({ textAlign: 'right' });
  for (const value of ['false', false, undefined] as const) {
    current.value = value;
    await expect.element(link).not.toHaveAttribute('data-current');
    if (value === undefined) await expect.element(link).not.toHaveAttribute('aria-current');
    else await expect.element(link).toHaveAttribute('aria-current', 'false');
  }
  await expect.element(button).toHaveAttribute('type', 'button');
  await expect.element(disabled).toBeDisabled();
  const url = location.href;
  try {
    await button.click();
    await userEvent.keyboard('{Enter}');
    expect(activate).toHaveBeenCalledTimes(2);
    expect(submit).not.toHaveBeenCalled();
    expect(location.href).toBe(url);
    await userEvent.tab({ shift: true });
    await expect.element(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#menu-list-target');
    expect(activate).toHaveBeenCalledTimes(2);
  } finally {
    history.replaceState(history.state, '', url);
  }
});

test('MenuListDisclosure names its triggers and updates a boolean v-model', async () => {
  const view = await render(MenuListDisclosureModel);
  const topics = view.getByRole('button', { name: 'Topics' });
  const resources = view.getByRole('button', { name: 'Resource branches' });
  const model = view.getByRole('status');

  await expect.element(topics).toHaveAttribute('aria-label', 'Topics');
  await expect.element(resources).toHaveAttribute('aria-labelledby', 'resource-heading');
  expect(topics.element().parentElement).toHaveAttribute('id', 'topics-item');
  expect(topics.element().parentElement).not.toHaveAttribute('aria-label');
  expect(resources.element().parentElement).not.toHaveAttribute('aria-labelledby');
  await expect.element(topics).toHaveAttribute('aria-expanded', 'false');
  await expect.element(model).toHaveTextContent('false');
  await topics.click();
  await expect.element(topics).toHaveAttribute('aria-expanded', 'true');
  await expect.element(model).toHaveTextContent('true');
  await topics.click();
  await expect.element(topics).toHaveAttribute('aria-expanded', 'false');
  await expect.element(model).toHaveTextContent('false');
});

test('MenuListDisclosure supports controlled and initially open nested branches without losing child state', async () => {
  const expanded = shallowRef(false);
  const view = await render({
    render: () =>
      h(MenuList, null, () => [
        h(
          MenuListDisclosure,
          {
            id: 'topics',
            defaultExpanded: true,
            expanded: expanded.value,
            'onUpdate:expanded': (open: boolean) => {
              expanded.value = open;
            },
            variant: 'box',
            size: 'small',
            indent: 2,
          },
          {
            label: () => h('span', 'Topics'),
            default: () =>
              h(MenuListDisclosure, { label: 'Resources', defaultExpanded: true }, () =>
                h(
                  'li',
                  h(MenuListLink, { href: '#resource' }, () => 'Resource'),
                ),
              ),
          },
        ),
      ]),
  });
  const topics = view.getByRole('button', { name: 'Topics' });
  const resources = view.getByRole('button', { name: 'Resources' });
  const resource = view.getByText('Resource', { exact: true });
  expect(topics.element().parentElement?.id).toBe('topics');
  await expect.element(topics).toHaveAttribute('aria-expanded', 'false');
  await expect.element(topics).toHaveAttribute('data-type', 'box');
  await expect.element(topics).toHaveAttribute('data-size', 'small');
  await topics.click();
  expect(expanded.value).toBe(true);
  await expect.element(resources).toHaveAttribute('aria-expanded', 'true');
  await expect.element(resources).toHaveStyle({ marginLeft: '32px' });
  expect(resources.element().getAttribute('aria-controls')).not.toBe(
    topics.element().getAttribute('aria-controls'),
  );
  await userEvent.tab();
  await expect.element(resources).toHaveFocus();
  await userEvent.tab();
  await expect.element(resource).toHaveFocus();
  expanded.value = false;
  await expect.element(topics).toHaveFocus();
  await expect.element(resource).not.toBeVisible();
  await userEvent.keyboard('{Enter}');
  await expect.element(resource).toBeVisible();
});
