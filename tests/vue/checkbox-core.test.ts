import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { defineComponent, h, nextTick, shallowRef } from 'vue';
import { render } from 'vitest-browser-vue';
import { Checkbox } from '@dads-ui/vue/checkbox';

function checkboxes(container: Element) {
  const inputs = [...container.querySelectorAll('input[type="checkbox"]')];
  return inputs.filter((input): input is HTMLInputElement => input instanceof HTMLInputElement);
}

const afterReset = () => new Promise((resolve) => setTimeout(resolve, 0));

test('boolean v-model follows clicks and the owner, and a declined click is undone', async () => {
  const enabled = shallowRef(false);
  let accept = true;
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Checkbox<boolean>, {
            label: 'Alerts',
            name: 'alerts',
            modelValue: enabled.value,
            'onUpdate:modelValue': (value: boolean) => {
              if (accept) enabled.value = value;
            },
          }),
        ]),
    ),
  );
  const [input] = checkboxes(view.container);
  const box = view.getByRole('checkbox', { name: 'Alerts' });
  await box.click();
  expect(enabled.value).toBe(true);
  expect(input?.checked).toBe(true);

  enabled.value = false;
  await nextTick();
  expect(input?.checked).toBe(false);

  accept = false;
  await box.click();
  await expect.poll(() => input?.checked).toBe(false);
});

test('custom true and false values, Set and shared array models update like native v-model', async () => {
  const delivery = shallowRef<'mail' | 'off'>('off');
  const topics = shallowRef(new Set(['news']));
  const days = shallowRef<string[]>([]);
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Checkbox<'mail' | 'off', 'mail', 'off'>, {
            label: 'Mail',
            trueValue: 'mail',
            falseValue: 'off',
            modelValue: delivery.value,
            'onUpdate:modelValue': (value: 'mail' | 'off') => (delivery.value = value),
          }),
          ...['news', 'updates'].map((value) =>
            h(Checkbox<Set<string>, undefined, undefined, string>, {
              key: value,
              label: value,
              name: 'topic',
              value,
              modelValue: topics.value,
              'onUpdate:modelValue': (next: Set<string>) => (topics.value = next),
            }),
          ),
          ...['mon', 'tue'].map((value) =>
            h(Checkbox<string[], undefined, undefined, string>, {
              key: value,
              label: value,
              name: 'day',
              value,
              modelValue: days.value,
              'onUpdate:modelValue': (next: string[]) => (days.value = next),
            }),
          ),
        ]),
    ),
  );
  await view.getByRole('checkbox', { name: 'Mail' }).click();
  expect(delivery.value).toBe('mail');
  expect(checkboxes(view.container).map((input) => input.checked)).toEqual([
    true,
    true,
    false,
    false,
    false,
  ]);
  await view.getByRole('checkbox', { name: 'updates' }).click();
  await view.getByRole('checkbox', { name: 'news' }).click();
  expect([...topics.value]).toEqual(['updates']);
  await view.getByRole('checkbox', { name: 'tue' }).click();
  await view.getByRole('checkbox', { name: 'mon' }).click();
  expect(days.value).toEqual(['tue', 'mon']);
});

test('a form reset restores native defaults and reports them to a shared array model', async () => {
  const days = shallowRef<string[]>(['mon']);
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          ...['mon', 'tue', 'wed'].map((value) =>
            h(Checkbox<string[], undefined, undefined, string>, {
              key: value,
              label: value,
              name: 'day',
              value,
              modelValue: days.value,
              'onUpdate:modelValue': (next: string[]) => (days.value = next),
            }),
          ),
        ]),
    ),
  );
  const [mon, tue, wed] = checkboxes(view.container);
  if (!mon || !tue || !wed?.form) throw new Error('Expected three checkboxes in a form');
  tue.defaultChecked = true;
  await view.getByRole('checkbox', { name: 'wed' }).click();
  expect(days.value).toEqual(['mon', 'wed']);

  wed.form.reset();
  await afterReset();
  await afterReset();
  expect([mon.checked, tue.checked, wed.checked]).toEqual([false, true, false]);
  expect(days.value).toEqual(['tue']);
});

test('without v-model the checkbox is native: defaultChecked, submission and reset', async () => {
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Checkbox, { label: 'Terms', name: 'terms', value: 'yes', defaultChecked: true }),
        ]),
    ),
  );
  const [input] = checkboxes(view.container);
  if (!input?.form) throw new Error('Expected a checkbox in a form');
  expect(input.defaultChecked).toBe(true);
  expect(new FormData(input.form).get('terms')).toBe('yes');
  await view.getByRole('checkbox', { name: 'Terms' }).click();
  expect(new FormData(input.form).get('terms')).toBe(null);
  input.form.reset();
  expect(input.checked).toBe(true);
});

test('aria-disabled keeps the checkbox focusable but ignores activation; indeterminate is a property', async () => {
  const view = await render(Checkbox, {
    props: { label: 'Locked', indeterminate: true },
    attrs: { 'aria-disabled': 'true' },
  });
  const [input] = checkboxes(view.container);
  const box = view.getByRole('checkbox', { name: 'Locked' });
  expect(input?.indeterminate).toBe(true);
  await userEvent.tab();
  await expect.element(box).toHaveFocus();
  await userEvent.keyboard('{Space}');
  input?.click();
  expect(input?.checked).toBe(false);
});
