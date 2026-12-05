import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import { ChipTag } from '@dads-ui/vue/chip-tag';
import ChipTagExample from '../../apps/docs/src/examples/vue/chip-tag.vue';

test('ChipTag removes only the targeted condition and returns focus so it can be selected again', async () => {
  const view = await render(ChipTagExample);
  const online = view.getByRole('checkbox', { name: 'オンライン対応', exact: true });
  const walkIn = view.getByRole('checkbox', { name: '予約不要', exact: true });
  const onlineTag = view.getByRole('button', { name: 'オンライン対応を解除', exact: true });
  const walkInTag = view.getByRole('button', { name: '予約不要を解除', exact: true });
  await expect.element(onlineTag).toHaveClass('rounded-full');
  await expect.element(onlineTag).toHaveStyle({ minHeight: '32px' });
  expect(
    Number.parseFloat(getComputedStyle(onlineTag.element()).borderTopLeftRadius),
  ).toBeGreaterThanOrEqual(16);

  for (const control of [online, walkIn, onlineTag]) {
    await userEvent.tab();
    await expect.element(control).toHaveFocus();
  }
  await userEvent.keyboard(' ');
  await expect.element(onlineTag).not.toBeInTheDocument();
  await expect.element(online).not.toBeChecked();
  await expect.element(online).toHaveFocus();
  await expect.element(walkInTag).toBeVisible();
  await expect.element(walkIn).toBeChecked();

  for (const control of [walkIn, walkInTag]) {
    await userEvent.tab();
    await expect.element(control).toHaveFocus();
  }
  await userEvent.keyboard('{Enter}');
  await expect.element(walkInTag).not.toBeInTheDocument();
  await expect.element(walkIn).toHaveFocus();
  const empty = view.getByText('条件は選択されていません。');
  await expect.element(empty).toBeVisible();
  expect(empty.element().closest('[aria-live]')?.getAttribute('aria-live')).toBe('polite');
  await online.click();
  await expect.element(online).toBeChecked();
  await expect.element(onlineTag).toBeVisible();
  await expect.element(empty).not.toBeInTheDocument();
});

test('ChipTag supports a custom removal name, decorative icon and native disabled state', async () => {
  const onRemove = vi.fn();
  const view = await render(ChipTag, {
    props: { label: 'Online', removeLabel: 'Remove Online filter', disabled: true },
    attrs: { onRemove, id: 'online-tag', 'data-chip': 'online', class: ['rounded-none'] },
    slots: {
      icon: () =>
        h('svg', { 'data-testid': 'online-icon', role: 'img', 'aria-label': 'Online icon' }),
    },
  });
  const disabledTag = view.getByRole('button', { name: 'Remove Online filter', exact: true });
  await expect.element(disabledTag).toHaveAttribute('id', 'online-tag');
  await expect.element(disabledTag).toHaveAttribute('data-chip', 'online');
  await expect.element(disabledTag).toHaveStyle({ borderRadius: '0px' });
  await expect.element(disabledTag.getByText('Online', { exact: true })).toBeVisible();
  const icon = view.getByTestId('online-icon');
  expect(icon.element().parentElement?.getAttribute('aria-hidden')).toBe('true');
  await expect.element(disabledTag.getByRole('img')).not.toBeInTheDocument();
  await expect.element(disabledTag).toBeDisabled();
  const disabledButton = disabledTag.element();
  if (!(disabledButton instanceof HTMLButtonElement)) throw new Error('Expected a native button');
  disabledButton.focus();
  disabledButton.click();
  await expect.element(disabledTag).not.toHaveFocus();
  expect(onRemove).not.toHaveBeenCalled();

  await view.rerender({ label: 'Online only', removeLabel: 'Remove Online only', disabled: false });
  const enabledTag = view.getByRole('button', { name: 'Remove Online only', exact: true });
  await enabledTag.click();
  expect(onRemove).toHaveBeenCalledTimes(1);
});

test.each([
  [true, false],
  ['true', 'false'],
] as const)(
  'ChipTag blocks keyboard removal with aria-disabled=%j and allows it with %j',
  async (disabled, enabled) => {
    const onRemove = vi.fn();
    const view = await render<typeof ChipTag>(ChipTag, {
      props: { label: 'Online', 'aria-disabled': disabled, onRemove },
    });
    const tag = view.getByRole('button', { name: 'Onlineを解除', exact: true });
    const button = tag.element();
    if (!(button instanceof HTMLButtonElement)) throw new Error('Expected a native button');
    button.focus();
    await userEvent.keyboard(' {Enter}');
    expect(onRemove).not.toHaveBeenCalled();
    await expect.element(tag).toHaveAttribute('aria-disabled', 'true');
    // DADS keeps an aria-disabled control in the tab order.
    await expect.element(tag).not.toHaveAttribute('disabled');
    await expect.element(tag).toHaveFocus();

    await view.rerender({ 'aria-disabled': enabled });
    await expect.element(tag).toHaveAttribute('aria-disabled', 'false');
    await expect.element(tag).toBeEnabled();
    button.focus();
    await expect.element(tag).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onRemove).toHaveBeenCalledTimes(1);
  },
);

test('ChipTag emits one remove on native activation without submitting or contributing a form value', async () => {
  const onRemove = vi.fn();
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  const view = await render({
    render: () =>
      h('form', { onSubmit }, [
        h('input', { name: 'query', value: 'guide', 'aria-label': 'Search' }),
        h(ChipTag, { label: 'Online', type: 'submit', name: 'tag', value: 'online', onRemove }),
      ]),
  });
  const tag = view.getByRole('button', { name: 'Onlineを解除', exact: true });
  await expect.element(tag).toHaveAttribute('type', 'button');
  const button = tag.element();
  const form = button.closest('form');
  if (!form) throw new Error('ChipTag must be rendered inside the form');
  expect(button.querySelector('a, button, input, [tabindex]')).toBeNull();
  await userEvent.tab();
  await userEvent.tab();
  await expect.element(tag).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(onRemove).toHaveBeenCalledTimes(1);
  expect(onSubmit).not.toHaveBeenCalled();
  expect([...new FormData(form)]).toEqual([['query', 'guide']]);
});
