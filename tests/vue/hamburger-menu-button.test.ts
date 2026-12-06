import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h, shallowRef } from 'vue';
import { HamburgerMenuButton } from '@dads-ui/vue/hamburger-menu-button';
import HamburgerMenuButtonExample from '../../apps/docs/src/examples/vue/hamburger-menu-button.vue';

test('HamburgerMenuButton names the available action and controls navigation with native keys', async () => {
  const view = await render(HamburgerMenuButtonExample);
  const open = view.getByRole('button', { name: 'メニュー', exact: true });
  const nav = view.getByRole('navigation', { name: 'ページ内メニュー' });
  const trigger = open.element();
  expect(trigger.tagName).toBe('BUTTON');
  await expect.element(open).toHaveAttribute('type', 'button');
  await expect.element(open).toHaveAttribute('aria-expanded', 'false');
  await expect.element(open).toHaveStyle({ columnGap: '4px' });
  const icon = trigger.querySelector('svg');
  expect(icon).toHaveAttribute('aria-hidden', 'true');
  expect(icon).toHaveStyle({ width: '24px', height: '24px' });
  const controls = trigger.getAttribute('aria-controls');
  const target = document.getElementById(controls ?? '');
  expect(target?.tagName).toBe('NAV');
  expect(target?.hidden).toBe(true);
  await expect.element(nav).not.toBeInTheDocument();

  await userEvent.tab();
  await expect.element(open).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  const close = view.getByRole('button', { name: '閉じる', exact: true });
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  expect(close.element().getAttribute('aria-controls')).toBe(controls);
  await expect.element(close).toHaveFocus();
  expect(nav.element()).toBe(target);
  await userEvent.tab();
  await expect.element(nav.getByRole('link', { name: '受付時間へ' })).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard('{Space}');
  await expect.element(open).toHaveFocus();
  await expect.element(open).toHaveAttribute('aria-expanded', 'false');
  await expect.element(nav).not.toBeInTheDocument();
});

test('HamburgerMenuButton follows external state with compact styling, custom labels and native attrs', async () => {
  const view = await render(HamburgerMenuButton, {
    props: {
      expanded: false,
      controls: 'site-nav',
      label: '案内を開く',
      closeLabel: '案内を閉じる',
      compact: true,
      class: ['rounded-none', { 'px-4': true }],
    },
    attrs: { id: 'site-nav-trigger', 'aria-haspopup': 'dialog' },
  });
  const open = view.getByRole('button', { name: '案内を開く', exact: true });
  await expect.element(open).toHaveStyle({
    minWidth: '44px',
    minHeight: '44px',
    borderRadius: '0px',
    paddingInline: '16px',
  });
  await expect.element(open).toHaveAttribute('aria-controls', 'site-nav');
  await expect.element(open).toHaveAttribute('aria-haspopup', 'dialog');
  await expect.element(open).toHaveAttribute('id', 'site-nav-trigger');
  const icon = open.element().querySelector('svg');
  expect(icon).toHaveStyle({ width: '44px', height: '28px' });
  const path = icon?.querySelector('path');
  const openPath = path?.getAttribute('d');

  await open.click();
  await expect.element(open).toHaveAttribute('aria-expanded', 'false');
  await view.rerender({ expanded: true });
  const close = view.getByRole('button', { name: '案内を閉じる', exact: true });
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  expect(path?.getAttribute('d')).not.toBe(openPath);
  await close.click();
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
});

test('HamburgerMenuButton exposes its native button and respects canceled or disabled activation', async () => {
  const instance = shallowRef<{ button: HTMLButtonElement | null } | null>(null);
  const updates: boolean[] = [];
  let submits = 0;
  let cancel = true;
  let clickTarget: EventTarget | null = null;
  const disabled = shallowRef(false);
  const view = await render({
    render: () =>
      h(
        'form',
        {
          onSubmit: (event: SubmitEvent) => {
            event.preventDefault();
            submits++;
          },
        },
        h(HamburgerMenuButton, {
          ref: instance,
          expanded: false,
          controls: 'site-nav',
          disabled: disabled.value,
          'aria-disabled': 'false',
          onClick: (event: MouseEvent) => {
            clickTarget = event.currentTarget;
            if (cancel) event.preventDefault();
          },
          'onUpdate:expanded': (expanded: boolean) => updates.push(expanded),
        }),
      ),
  });
  const button = view.getByRole('button', { name: 'メニュー' });
  const native = instance.value?.button;
  if (!native) throw new Error('Expected an exposed native button');
  expect(native).toBe(button.element());
  native.focus();
  await expect.element(button).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(clickTarget).toBe(native);
  expect(updates).toEqual([]);

  cancel = false;
  await button.click();
  expect(updates).toEqual([true]);
  await expect.element(button).toHaveAttribute('aria-expanded', 'false');
  expect(submits).toBe(0);
  disabled.value = true;
  await expect.element(button).toBeDisabled();
  native.click();
  expect(updates).toEqual([true]);
});

test.each([
  { representation: 'string', disabled: 'true', enabled: 'false' },
  { representation: 'boolean', disabled: true, enabled: false },
] as const)(
  'HamburgerMenuButton honors $representation aria-disabled values',
  async ({ disabled, enabled }) => {
    const ariaDisabled = shallowRef<typeof disabled | typeof enabled>(disabled);
    const updates: boolean[] = [];
    const view = await render({
      render: () =>
        h(HamburgerMenuButton, {
          expanded: false,
          controls: 'site-nav',
          'aria-disabled': ariaDisabled.value,
          'onUpdate:expanded': (expanded: boolean) => updates.push(expanded),
        }),
    });
    const button = view.getByRole('button', { name: 'メニュー' });
    const native = button.element();
    if (!(native instanceof HTMLButtonElement)) throw new Error('Expected a native button');
    await expect.element(button).toHaveAttribute('aria-disabled', 'true');
    native.focus();
    // DADS keeps an aria-disabled control in the tab order.
    await expect.element(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    native.click();
    expect(updates).toEqual([]);
    expect(native.disabled).toBe(false);

    ariaDisabled.value = enabled;
    await expect.element(button).toHaveAttribute('aria-disabled', 'false');
    expect(native.disabled).toBe(false);
    await button.click();
    expect(updates).toEqual([true]);
  },
);
