import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { Button } from '@dads-ui/vue/button';
import ModelForm from './ModelForm.vue';

test('Button uses the same default recipe, native keyboard events, slots and caller overrides', async () => {
  let clicks = 0;
  const view = await render(Button, {
    slots: { default: 'Save' },
    attrs: {
      onClick: () => {
        clicks++;
      },
    },
  });
  const button = view.getByRole('button', { name: 'Save' });
  await expect.element(button).toHaveStyle('background-color: rgb(0, 23, 193)');
  await expect.element(button).toHaveStyle('min-width: 96px');
  await expect.element(button).toHaveAttribute('type', 'button');
  await userEvent.tab();
  await userEvent.keyboard('{Space}');
  expect(clicks).toBe(1);
  await view.rerender({ variant: 'outline', size: 'sm', class: 'rounded-none', disabled: true });
  await expect.element(button).toBeDisabled();
  await expect.element(button).toHaveStyle('border-radius: 0px');
});

test('selection filters without committing, restores trigger focus and submits only a listed v-model value', async () => {
  const view = await render(ModelForm, { props: { mode: 'selection' } });
  const trigger = view.getByRole('button', { name: /City/ });
  await trigger.click();
  const filter = page.getByRole('combobox', { name: /Cityの候補/ });
  await filter.fill('Tok');
  await expect.element(page.getByRole('option', { name: /Tokyo/ })).toBeVisible();
  await expect.element(view.getByText('Model: none')).toBeVisible();
  await userEvent.keyboard('{ArrowDown}{Enter}');
  await expect.element(view.getByText('Model: Tokyo')).toBeVisible();
  await expect.element(trigger).toHaveFocus();
  await view.getByRole('button', { name: 'Save' }).click();
  await expect
    .element(view.container.querySelector('output'))
    .toHaveTextContent('[["city","Tokyo"]]');
  await view.getByRole('button', { name: 'Set Osaka' }).click();
  await expect.element(trigger).toHaveAccessibleName('City Osaka');
  await trigger.click();
  await expect.element(filter).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
  await view.getByRole('button', { name: 'Remove Osaka' }).click();
  await expect.element(view.getByText('Model: none')).toBeVisible();
});

test('suggestion submits the in-progress free text without requiring selection', async () => {
  const view = await render(ModelForm, { props: { mode: 'suggestion' } });
  const input = view.getByRole('combobox', { name: 'City' });
  await expect.element(input).toHaveAccessibleDescription('Choose a destination');
  await input.fill('Kyoto');
  await view.getByRole('button', { name: 'Save' }).click();
  await expect
    .element(view.container.querySelector('output'))
    .toHaveTextContent('[["city","Kyoto"]]');
});
