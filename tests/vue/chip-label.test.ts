import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import ChipLabel from '@dads-ui/vue/chip-label';

test('ChipLabel displays status text and adds no tab stops with or without an icon', async () => {
  const view = await render({
    render: () =>
      h('div', [
        h('button', 'Before'),
        h(ChipLabel, { 'data-testid': 'chip' }, { default: () => '未提出' }),
        h(ChipLabel, null, { default: () => '受付済み', icon: () => h('svg') }),
        h('button', 'After'),
      ]),
  });
  const chip = view.getByTestId('chip');
  await expect.element(view.getByText('未提出')).toBeVisible();
  expect(chip.element().tagName).toBe('SPAN');
  expect(chip.element().children).toHaveLength(1);
  await expect.element(chip).toHaveAttribute('data-style', 'text');
  await expect.element(chip).toHaveAttribute('data-color', 'gray');
  await expect.element(chip).toHaveStyle({ minHeight: '32px', padding: '4px 8px' });
  const before = view.getByRole('button', { name: 'Before' });
  await before.click();
  await expect.element(before).toHaveFocus();
  await userEvent.tab();
  await expect.element(view.getByRole('button', { name: 'After' })).toHaveFocus();
});

test('ChipLabel hides its decorative icon and updates the recipe, retaining caller attrs', async () => {
  const view = await render(ChipLabel, {
    props: { variant: 'filled-1', color: 'green' },
    attrs: { 'data-testid': 'chip', id: 'application-status' },
    slots: {
      default: '受付済み',
      icon: () => h('svg', { 'data-testid': 'check', role: 'img', 'aria-label': 'Check mark' }),
    },
  });
  const chip = view.getByTestId('chip');
  const icon = view.getByTestId('check');
  await expect.element(view.getByText('受付済み')).toBeVisible();
  await expect.element(chip).toHaveStyle({ backgroundColor: 'rgb(230, 245, 236)' });
  await expect.element(icon).toHaveStyle({ width: '24px', height: '24px' });
  expect(icon.element().parentElement?.getAttribute('aria-hidden')).toBe('true');
  await expect.element(view.getByRole('img')).not.toBeInTheDocument();

  await view.rerender({
    variant: 'outlined',
    color: 'blue',
    class: ['rounded-none', { 'px-4': true }],
  });
  await expect.element(chip).toHaveAttribute('data-style', 'outlined');
  await expect.element(chip).toHaveAttribute('data-color', 'blue');
  await expect.element(chip).toHaveAttribute('id', 'application-status');
  await expect.element(chip).toHaveStyle({
    backgroundColor: 'rgb(255, 255, 255)',
    borderRadius: '0px',
    paddingInline: '16px',
  });
  await expect.element(view.getByText('受付済み')).toBeVisible();
});
