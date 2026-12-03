import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h, shallowRef } from 'vue';
import { MenuSub, MenuSubContent, MenuSubTrigger } from '@ui-sdk/vue/menu';
import MenuList, { MenuListButton } from '@dads-ui/vue/menu-list';
import MenuListBox, { MenuListBoxItem } from '@dads-ui/vue/menu-list-box';
import MenuListBoxExample from '../../app/vue/examples/menu-list-box.vue';

test('MenuListBox click puts only the active item in the tab order and selection restores focus', async () => {
  const view = await render(MenuListBoxExample);
  const opener = view.getByRole('button', { name: '表示設定' });
  const menu = view.getByRole('menu', { name: '表示設定' });
  const enlarge = menu.getByRole('menuitem', { name: '文字を大きくする' });
  const restore = menu.getByRole('menuitem', { name: '標準に戻す' });
  const sample = view.getByText('窓口で申請書をご提出ください。');

  await expect.element(opener).toHaveAttribute('aria-haspopup', 'menu');
  await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
  await expect.element(opener).toHaveStyle({ minHeight: '44px' });
  await expect.element(menu).not.toBeInTheDocument();

  await opener.click();
  await expect.element(opener).toHaveAttribute('aria-expanded', 'true');
  await expect.element(menu).toHaveStyle({ paddingTop: '16px' });
  await expect.element(enlarge).toHaveFocus();
  await expect.element(enlarge).toHaveAttribute('type', 'button');
  expect(menu.element().querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  await expect.element(enlarge).toHaveAttribute('tabindex', '0');
  await userEvent.keyboard('{Enter}');
  await expect.element(sample).toHaveStyle({ fontSize: '24px' });
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();

  await opener.click();
  await expect.element(enlarge).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(restore).toHaveFocus();
  await expect.element(restore).toHaveAttribute('tabindex', '0');
  await expect.element(enlarge).toHaveAttribute('tabindex', '-1');
  await userEvent.keyboard('{Enter}');
  await expect.element(sample).toHaveStyle({ fontSize: '16px' });
  await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();

  await opener.click();
  await opener.click();
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();
});

test('MenuListBox supports keyboard entry, focusable disabled commands, Escape and a native link', async () => {
  const view = await render(MenuListBoxExample);
  const opener = view.getByRole('button', { name: '表示設定' });
  const menu = view.getByRole('menu', { name: '表示設定' });
  const enlarge = menu.getByRole('menuitem', { name: '文字を大きくする' });
  const restore = menu.getByRole('menuitem', { name: '標準に戻す' });
  const guide = menu.getByRole('menuitem', { name: '利用案内へ' });

  await userEvent.tab();
  await expect.element(opener).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(enlarge).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(restore).toHaveFocus();
  await expect.element(restore).toHaveAttribute('aria-disabled', 'true');
  await userEvent.keyboard('{Enter}');
  await expect.element(restore).toHaveFocus();
  await expect.element(menu).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();

  await userEvent.keyboard('{ArrowUp}');
  await expect.element(guide).toHaveFocus();
  expect(guide.element().tagName).toBe('A');
  await expect.element(guide).toHaveAttribute('href', '#reading-guide');
  await userEvent.keyboard('{Home}');
  await expect.element(enlarge).toHaveFocus();
  await userEvent.keyboard('{End}');
  await expect.element(guide).toHaveFocus();
  const url = location.href;
  try {
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#reading-guide');
    await expect.element(menu).not.toBeInTheDocument();

    history.replaceState(history.state, '', url);
    await opener.click();
    await guide.click();
    expect(location.hash).toBe('#reading-guide');
    await expect.element(menu).not.toBeInTheDocument();
  } finally {
    history.replaceState(history.state, '', url);
  }
});

test.each([
  { state: 'disabled prop', prop: 'disabled', off: false, on: true },
  { state: 'boolean aria-disabled', prop: 'aria-disabled', off: false, on: true },
  { state: 'string aria-disabled', prop: 'aria-disabled', off: 'false', on: 'true' },
] as const)(
  'MenuListBoxItem with $state remains focusable but does not select on Enter or click',
  async ({ prop, off, on }) => {
    const disabled = shallowRef(true);
    const select = vi.fn();
    const view = await render({
      render: () =>
        h(MenuListBox, { label: 'Options' }, () => [
          h(MenuListBoxItem, { value: 'keep' }, () => 'Keep'),
          h(
            MenuListBoxItem,
            { value: 'remove', [prop]: disabled.value ? on : off, onSelect: select },
            () => 'Remove',
          ),
        ]),
    });
    const opener = view.getByRole('button', { name: 'Options' });
    const menu = view.getByRole('menu', { name: 'Options' });
    const remove = menu.getByRole('menuitem', { name: 'Remove' });

    await opener.click();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(remove).toHaveFocus();
    await expect.element(remove).toHaveAttribute('tabindex', '0');
    await expect.element(remove).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{Enter}');
    expect(select).not.toHaveBeenCalled();
    // Bypass Playwright's ARIA check so Chromium sends the click to the item.
    await remove.click({ force: true });
    expect(select).not.toHaveBeenCalled();
    await expect.element(remove).toHaveFocus();
    await expect.element(menu).toBeVisible();

    disabled.value = false;
    await remove.click();
    expect(select).toHaveBeenCalledTimes(1);
    await expect.element(menu).not.toBeInTheDocument();
  },
);

test('MenuListBoxItem passes the selection event and leaves dismissal to the SDK until selection settles', async () => {
  let resolveSelection: (() => void) | undefined;
  const pending = new Promise<void>((resolve) => {
    resolveSelection = resolve;
  });
  const select = vi.fn((_event: Event) => pending);
  const view = await render({
    render: () =>
      h(MenuListBox, { label: 'Options' }, () =>
        h(MenuListBoxItem, { value: 'save', onSelect: select }, () => 'Save'),
      ),
  });
  const opener = view.getByRole('button', { name: 'Options' });
  const menu = view.getByRole('menu', { name: 'Options' });
  const save = menu.getByRole('menuitem', { name: 'Save' });

  await opener.click();
  await save.click();
  await expect.element(menu).toBeVisible();
  expect(select).toHaveBeenCalledExactlyOnceWith(expect.any(Event));
  await expect.element(save).toHaveAttribute('aria-busy', 'true');
  await expect.element(save).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await save.click({ force: true });
  expect(select).toHaveBeenCalledTimes(1);

  if (!resolveSelection) throw new Error('Expected a pending selection resolver');
  resolveSelection();
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();
});

test('MenuListBoxItem can prevent dismissal through the selection event', async () => {
  const select = vi.fn((event: Event) => event.preventDefault());
  const view = await render({
    render: () =>
      h(MenuListBox, { label: 'Options' }, () =>
        h(MenuListBoxItem, { value: 'keep', onSelect: select }, () => 'Keep open'),
      ),
  });
  const opener = view.getByRole('button', { name: 'Options' });
  const menu = view.getByRole('menu', { name: 'Options' });
  const keep = menu.getByRole('menuitem', { name: 'Keep open' });

  await opener.click();
  await userEvent.keyboard('{Enter}');
  expect(select).toHaveBeenCalledTimes(1);
  await expect.element(menu).toBeVisible();
  await expect.element(keep).toHaveFocus();
});

test('MenuListBox composes with SDK submenus and leaves dismiss and focus restoration to the SDK', async () => {
  const choose = vi.fn();
  const view = await render({
    render: () =>
      h('div', [
        h(
          MenuListBox,
          {
            label: 'Options',
            id: 'view-options',
            class: ['mt-4', { 'text-right': true }],
            size: 'sm',
            appearance: 'filled',
            fontWeight: 'bold',
            align: 'end',
          },
          {
            icon: () => h('span', 'Decorative'),
            default: () => [
              h(MenuListBoxItem, { value: 'first' }, () => 'First'),
              h('li', { role: 'none' }, [
                h(MenuSub, null, () => [
                  h(MenuSubTrigger, null, {
                    render: ({ props }: { props: Record<string, unknown> }) =>
                      h(MenuListButton, { ...props, variant: 'box' }, () => 'More'),
                  }),
                  h(MenuSubContent, null, () =>
                    h(MenuList, { role: 'none' }, () =>
                      h(
                        MenuListBoxItem,
                        { value: 'nested', onSelect: choose },
                        () => 'Nested action',
                      ),
                    ),
                  ),
                ]),
              ]),
            ],
          },
        ),
        h(MenuListBox, { label: 'Unavailable', disabled: true }, () =>
          h(
            MenuListBoxItem,
            { value: 'unavailable', onSelect: choose },
            () => 'Unavailable action',
          ),
        ),
        h('button', { type: 'button' }, 'Outside'),
      ]),
  });
  const opener = view.getByRole('button', { name: 'Options', exact: true });
  const menu = view.getByRole('menu', { name: 'Options' });
  const branch = menu.getByRole('menuitem', { name: 'More', exact: true });
  const submenu = menu.getByRole('menu', { name: 'More' });
  const nested = submenu.getByRole('menuitem', { name: 'Nested action' });
  const outside = view.getByRole('button', { name: 'Outside' });

  await expect.element(view.getByRole('button', { name: 'Unavailable' })).toBeDisabled();
  expect(opener.element().parentElement).toHaveAttribute('id', 'view-options');
  expect(opener.element().parentElement).toHaveClass('dads-menu-list-box', 'mt-4', 'text-right');
  await expect.element(opener).toHaveStyle({ minHeight: '36px', fontWeight: '700' });

  await opener.click();
  await expect.element(menu).toHaveAttribute('data-align', 'end');
  await userEvent.keyboard('{ArrowDown}{ArrowRight}');
  await expect.element(nested).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(submenu).not.toBeInTheDocument();
  await expect.element(menu).toBeVisible();
  await expect.element(branch).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(nested).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(choose).toHaveBeenCalledTimes(1);
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();

  await opener.click();
  await outside.click();
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(outside).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(opener).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.tab();
  await expect.element(outside).toHaveFocus();
  await expect.element(menu).not.toBeInTheDocument();
});
