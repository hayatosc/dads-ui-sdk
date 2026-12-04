import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { defineComponent, h, nextTick, ref, shallowRef, toRaw } from 'vue';
import { render } from 'vitest-browser-vue';
import Checkbox, { CheckboxGroup } from '@dads-ui/vue/checkbox';
import Example from '../../apps/docs/src/examples/vue/checkbox.vue';
import CheckboxModel from './CheckboxModel.vue';

function nativeInput(element: Element) {
  if (!(element instanceof HTMLInputElement)) throw new Error('Expected a native input');
  return element;
}

function formData(input: HTMLInputElement) {
  if (!input.form) throw new Error('Expected an input with a form owner');
  return new FormData(input.form);
}

test('Checkbox example uses native keyboard and label activation and submits only selected topics', async () => {
  const view = await render(Example);
  const group = view.getByRole('group', { name: '配信する情報' });
  const all = group.getByRole('checkbox', { name: 'すべて選択' });
  const news = group.getByRole('checkbox', { name: '広報' });
  const safety = group.getByRole('checkbox', { name: '防災' });
  const events = group.getByRole('checkbox', { name: /イベント/ });
  const allInput = nativeInput(all.element());
  const newsInput = nativeInput(news.element());
  expect(allInput.type).toBe('checkbox');
  expect(allInput.indeterminate).toBe(true);
  expect(allInput.checked).toBe(false);
  expect(allInput.matches(':indeterminate')).toBe(true);
  await expect.element(all).not.toHaveAttribute('aria-checked');
  await expect.element(news).toBeChecked();
  await expect.element(safety).not.toBeChecked();
  await expect.element(events).toBeDisabled();
  expect(formData(newsInput).getAll('topic')).toEqual(['広報']);
  await expect.element(all).toHaveStyle({ width: '24px' });
  await expect.element(news).toHaveStyle({ width: '18px' });

  await userEvent.tab();
  await expect.element(all).toHaveFocus();
  await userEvent.keyboard('{Space}');
  await expect.element(all).toBeChecked();
  expect(allInput.indeterminate).toBe(false);
  expect(formData(newsInput).getAll('topic')).toEqual(['広報', '防災']);
  nativeInput(events.element()).focus();
  await expect.element(all).toHaveFocus();
  await group.getByText('イベント（配信準備中）', { exact: true }).click({ force: true });
  await expect.element(events).not.toBeChecked();

  await group.getByText('広報', { exact: true }).click();
  await expect.element(news).not.toBeChecked();
  await expect.element(safety).toBeChecked();
  expect(allInput.indeterminate).toBe(true);
  await group.getByText('防災', { exact: true }).click();
  expect(allInput.indeterminate).toBe(false);
  await expect.element(news).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(news)
    .toHaveAccessibleDescription(
      '情報を選択してください。 受け取りたい情報を1つ以上選んでください。',
    );
  expect(formData(newsInput).getAll('topic')).toEqual([]);

  await view.getByRole('button', { name: '初期値に戻す' }).click();
  await expect.element(news).toBeChecked();
  await expect.element(news).not.toHaveAttribute('aria-invalid');
  expect(allInput.indeterminate).toBe(true);
  await view.getByRole('button', { name: '送信' }).click();
  await expect.element(view.getByRole('status')).toHaveTextContent('送信内容: 広報');
});

test('Checkbox caller classes override the default disabled border', async () => {
  const view = await render({
    render: () =>
      h(Checkbox, {
        label: 'Unavailable',
        'aria-disabled': true,
        class: '[&:is(:disabled,[aria-disabled=true])]:border-dads-red-900',
      }),
  });
  await expect.element(view.getByRole('checkbox')).toHaveStyle({ borderColor: 'rgb(206, 0, 0)' });
});

test('CheckboxGroup preserves label slots and reactively associates native controls with group feedback', async () => {
  const error = shallowRef('Choose one or more topics.');
  const disabled = shallowRef(false);
  const groupId = shallowRef<string>();
  const native = shallowRef<{ input: HTMLInputElement | null } | null>(null);
  const changes: (EventTarget | null)[] = [];
  const view = await render({
    render: () =>
      h('form', [
        h('p', { id: 'choice-note' }, 'Delivered on Mondays.'),
        h('p', { id: 'group-note' }, 'Change these at any time.'),
        h(
          CheckboxGroup,
          {
            label: 'Fallback group name',
            id: groupId.value,
            supportText: 'Select topics.',
            errorText: error.value,
            'aria-describedby': 'group-note',
            disabled: disabled.value,
            class: ['p-2'],
          },
          {
            label: () => h('strong', 'Delivery preferences'),
            default: () => [
              h(
                Checkbox,
                {
                  ref: native,
                  label: 'Fallback choice name',
                  id: 'news-choice',
                  name: 'topic',
                  value: 'news',
                  required: true,
                  size: 'lg',
                  class: { 'rounded-none': true },
                  'aria-describedby': 'choice-note',
                  'aria-invalid': false,
                  onChange: (event: Event) => changes.push(event.currentTarget),
                },
                { label: () => h('em', 'News') },
              ),
              h(Checkbox, { label: 'Updates', name: 'topic', value: 'updates' }),
            ],
          },
        ),
      ]),
  });
  const group = view.getByRole('group', { name: 'Delivery preferences' });
  const news = group.getByRole('checkbox', { name: 'News' });
  const updates = group.getByRole('checkbox', { name: 'Updates' });
  const label = group.getByText('News', { exact: true });
  const input = nativeInput(news.element());
  const fieldset = group.element();
  const generatedId = fieldset.id;
  expect(fieldset.tagName).toBe('FIELDSET');
  expect(generatedId).not.toBe('');
  expect(fieldset.firstElementChild?.tagName).toBe('LEGEND');
  expect(fieldset.firstElementChild?.querySelector('strong')?.textContent).toBe(
    'Delivery preferences',
  );
  expect(label.element().tagName).toBe('EM');
  expect(input.labels?.[0]?.contains(label.element())).toBe(true);
  expect(native.value?.input).toBe(input);
  expect(input.required).toBe(true);
  expect(input.validity.valueMissing).toBe(true);
  await expect.element(news).toHaveAttribute('id', 'news-choice');
  await expect.element(group).toHaveStyle({ padding: '8px' });
  await expect.element(news).toHaveStyle({ width: '33px', borderRadius: '0px' });
  await expect
    .element(group)
    .toHaveAttribute('aria-describedby', `${generatedId}-error ${generatedId}-support group-note`);
  await expect
    .element(news)
    .toHaveAttribute(
      'aria-describedby',
      `choice-note ${generatedId}-error ${generatedId}-support group-note`,
    );
  await expect.element(news).toHaveAttribute('aria-invalid', 'false');
  await expect.element(updates).toHaveAttribute('aria-invalid', 'true');

  await label.click();
  await expect.element(news).toBeChecked();
  await expect.element(news).toHaveFocus();
  expect(changes).toEqual([input]);
  expect(input.validity.valueMissing).toBe(false);
  expect(formData(input).getAll('topic')).toEqual(['news']);

  groupId.value = 'preferences';
  error.value = '';
  disabled.value = true;
  await expect.element(group).toHaveAttribute('id', 'preferences');
  await expect
    .element(news)
    .toHaveAttribute('aria-describedby', 'choice-note preferences-support group-note');
  await expect.element(updates).not.toHaveAttribute('aria-invalid');
  await expect.element(news).toBeDisabled();
  expect(input.disabled).toBe(false);
  expect(input.matches(':disabled')).toBe(true);
  expect(formData(input).getAll('topic')).toEqual([]);
  await label.click({ force: true });
  await expect.element(news).toBeChecked();
  expect(changes).toEqual([input]);
});

test.each(['checked', 'v-model'] as const)(
  'Checkbox reconciles accepted and declined native activations with %s',
  async (binding) => {
    const checked = shallowRef(true);
    let accept = false;
    const modelUpdates: boolean[] = [];
    const changes: { input: HTMLInputElement; checked: boolean; trusted: boolean }[] = [];
    const bubbled: boolean[] = [];
    const view = await render({
      render: () =>
        h(
          'form',
          {
            onChange: (event: Event) => {
              if (event.target instanceof HTMLInputElement) bubbled.push(event.target.checked);
            },
          },
          [
            h(Checkbox<boolean, undefined, undefined, 'news'>, {
              label: 'News',
              name: 'topic',
              value: 'news',
              ...(binding === 'checked'
                ? { checked: checked.value }
                : {
                    modelValue: checked.value,
                    'onUpdate:modelValue': (next: boolean) => {
                      modelUpdates.push(next);
                      if (accept) checked.value = next;
                    },
                  }),
              onChange: (event: Event) => {
                if (!(event.currentTarget instanceof HTMLInputElement)) {
                  throw new Error('Expected a native input change');
                }
                const input = event.currentTarget;
                changes.push({ input, checked: input.checked, trusted: event.isTrusted });
                if (binding === 'checked' && accept) checked.value = input.checked;
              },
            }),
          ],
        ),
    });
    const checkbox = view.getByRole('checkbox', { name: 'News' });
    const label = view.getByText('News', { exact: true });
    const input = nativeInput(checkbox.element());
    async function expectChecked(expected: boolean) {
      await expect.poll(() => input.checked).toBe(expected);
      expect(checked.value).toBe(expected);
      expect(formData(input).getAll('topic')).toEqual(expected ? ['news'] : []);
    }

    await expectChecked(true);
    await userEvent.tab();
    await expect.element(checkbox).toHaveFocus();
    await userEvent.keyboard('{Space}');
    await expectChecked(true);

    accept = true;
    await label.click();
    await expectChecked(false);
    accept = false;
    await label.click();
    await expectChecked(false);

    accept = true;
    await userEvent.keyboard('{Space}');
    await expectChecked(true);
    await expect.element(checkbox).toHaveFocus();

    const attempted = [false, false, true, true];
    expect(changes).toEqual(attempted.map((checked) => ({ input, checked, trusted: true })));
    expect(bubbled).toEqual(attempted);
    expect(modelUpdates).toEqual(binding === 'v-model' ? attempted : []);
  },
);

test('Checkbox forwards scalar v-model and custom true and false values without altering form values', async () => {
  const view = await render(CheckboxModel);
  const enabled = view.getByRole('checkbox', { name: 'Enable alerts' });
  const mail = view.getByRole('checkbox', { name: 'Deliver by mail' });
  const status = view.getByRole('status', { name: 'Delivery settings' });
  const input = nativeInput(mail.element());
  await expect.element(enabled).not.toBeChecked();
  await expect.element(mail).not.toBeChecked();
  await expect.element(status).toHaveTextContent(':off');
  expect([...formData(input)]).toEqual([]);

  await enabled.click();
  await mail.click();
  await expect.element(status).toHaveTextContent('true:mail');
  expect([...formData(input)]).toEqual([
    ['alerts', 'on'],
    ['delivery', 'postal'],
  ]);
  await mail.click();
  await enabled.click();
  await expect.element(status).toHaveTextContent('false:off');
  expect([...formData(input)]).toEqual([]);

  await view.getByRole('button', { name: 'Enable mail from parent' }).click();
  await expect.element(mail).toBeChecked();
  expect(mail.element()).toBe(input);
  expect([...formData(input)]).toEqual([['delivery', 'postal']]);
});

test('Checkbox preserves a custom null model value and restores both boolean fallbacks when overrides are removed', async () => {
  const view = await render(CheckboxModel);
  const checkbox = view.getByRole('checkbox', { name: 'Preference' });
  const value = view.getByRole('status', { name: 'Preference value' });
  const input = nativeInput(checkbox.element());

  await checkbox.click();
  await expect.element(value).toHaveTextContent('"yes"');
  await checkbox.click();
  await expect.element(value).toHaveTextContent('null');
  await checkbox.click();
  await expect.element(checkbox).toBeChecked();
  await view.getByRole('button', { name: 'Remove custom values' }).click();
  expect(checkbox.element()).toBe(input);
  await checkbox.click();
  await expect.element(value).toHaveTextContent('false');
  await checkbox.click();
  await expect.element(value).toHaveTextContent('true');
});

test('Checkbox updates a Set model without changing native submission values', async () => {
  const view = await render(CheckboxModel);
  const news = view.getByRole('checkbox', { name: 'News' });
  const updates = view.getByRole('checkbox', { name: 'Updates' });
  const topics = view.getByRole('status', { name: 'Topics' });
  const input = nativeInput(news.element());
  expect(formData(input).getAll('topic')).toEqual(['news']);
  await updates.click();
  await expect.element(topics).toHaveTextContent('["news","updates"]');
  expect(formData(input).getAll('topic')).toEqual(['news', 'updates']);
  await news.click();
  await expect.element(topics).toHaveTextContent('["updates"]');
  expect(formData(input).getAll('topic')).toEqual(['updates']);
});

test('Checkbox settles a shared array v-model after both checked topics move to an external reset owner', async () => {
  const topics = shallowRef<string[]>([]);
  const moved = shallowRef(false);
  const changes: Event[] = [];
  const view = await render({
    render: () =>
      h('div', [
        h(
          'form',
          { id: 'checkbox-initial-owner' },
          ['広報', '防災'].map((value) =>
            h(Checkbox<string[], undefined, undefined, string>, {
              key: value,
              label: value,
              name: 'topic',
              value,
              form: moved.value ? 'checkbox-external-owner' : undefined,
              modelValue: topics.value,
              'onUpdate:modelValue': (next: string[]) => (topics.value = next),
              onChange: (event: Event) => changes.push(event),
            }),
          ),
        ),
        h('form', { id: 'checkbox-external-owner' }),
      ]),
  });
  const news = view.getByRole('checkbox', { name: '広報' });
  const safety = view.getByRole('checkbox', { name: '防災' });
  const newsInput = nativeInput(news.element());
  const safetyInput = nativeInput(safety.element());
  const firstOwner = newsInput.form;
  await news.click();
  await safety.click();
  const beforeReset = topics.value;
  expect(beforeReset).toEqual(['広報', '防災']);
  expect(formData(newsInput).getAll('topic')).toEqual(beforeReset);

  moved.value = true;
  await nextTick();
  const external = newsInput.form;
  if (!external) throw new Error('Expected an external form owner');
  expect(external).not.toBe(firstOwner);
  expect(safetyInput.form).toBe(external);
  expect(news.element()).toBe(newsInput);
  expect(safety.element()).toBe(safetyInput);
  firstOwner?.reset();
  expect(formData(newsInput).getAll('topic')).toEqual(beforeReset);
  external.reset();
  expect(newsInput.checked).toBe(false);
  expect(safetyInput.checked).toBe(false);
  expect(formData(newsInput).getAll('topic')).toEqual([]);
  await expect.poll(() => topics.value).toEqual([]);
  expect([newsInput.checked, safetyInput.checked]).toEqual([false, false]);
  expect(formData(newsInput).getAll('topic')).toEqual([]);
  expect(beforeReset).toEqual(['広報', '防災']);
  expect(changes).toHaveLength(2);
});

test('Checkbox resets a shared array against mixed native defaults using Vue loose option equality', async () => {
  const morning = { hour: 7 };
  const afternoon = { hour: 15 };
  const unrepresented = { hour: 21 };
  const selected = shallowRef([{ ...afternoon }, unrepresented]);
  const view = await render({
    render: () =>
      h('form', [
        ...[
          { name: 'morning', value: morning },
          { name: 'afternoon', value: afternoon },
        ].map(({ name, value }) =>
          h(Checkbox<(typeof morning)[], undefined, undefined, typeof morning>, {
            key: name,
            name,
            value,
            label: name,
            modelValue: selected.value,
            'onUpdate:modelValue': (next: (typeof morning)[]) => (selected.value = next),
          }),
        ),
        h('button', { type: 'reset' }, 'Restore schedule'),
      ]),
  });
  const first = view.getByRole('checkbox', { name: 'morning' });
  const firstInput = nativeInput(first.element());
  const secondInput = nativeInput(view.getByRole('checkbox', { name: 'afternoon' }).element());
  expect(secondInput.checked).toBe(true);
  await first.click();
  firstInput.defaultChecked = true;
  await first.click();
  const before = selected.value;
  expect([firstInput.checked, secondInput.checked]).toEqual([false, true]);
  expect([...formData(firstInput)]).toEqual([['afternoon', '[object Object]']]);

  await view.getByRole('button', { name: 'Restore schedule' }).click();
  await expect.poll(() => selected.value).toEqual([unrepresented, morning]);
  expect(selected.value[0]).toBe(unrepresented);
  expect(selected.value[1]).toBe(morning);
  expect(selected.value).not.toBe(before);
  expect(before).toEqual([afternoon, unrepresented]);
  expect([firstInput.checked, secondInput.checked]).toEqual([true, false]);
  expect([...formData(firstInput)]).toEqual([['morning', '[object Object]']]);
});

test('Checkbox resets its shared Set model and scalar v-model against mixed native defaults', async () => {
  const view = await render(CheckboxModel);
  const news = view.getByRole('checkbox', { name: 'News' });
  const updates = view.getByRole('checkbox', { name: 'Updates' });
  const topics = view.getByRole('status', { name: 'Topics' });
  const newsInput = nativeInput(news.element());
  const updatesInput = nativeInput(updates.element());
  await updates.click();
  updatesInput.defaultChecked = true;
  await updates.click();
  expect([newsInput.checked, updatesInput.checked]).toEqual([true, false]);
  expect(formData(newsInput).getAll('topic')).toEqual(['news']);
  newsInput.form?.reset();
  await expect.element(topics).toHaveTextContent('["updates"]');
  expect([newsInput.checked, updatesInput.checked]).toEqual([false, true]);
  expect(formData(newsInput).getAll('topic')).toEqual(['updates']);

  const mail = view.getByRole('checkbox', { name: 'Deliver by mail' });
  const mailInput = nativeInput(mail.element());
  const status = view.getByRole('status', { name: 'Delivery settings' });
  await mail.click();
  mailInput.form?.reset();
  await expect.element(status).toHaveTextContent(':off');
  expect(mailInput.checked).toBe(false);
  expect(formData(mailInput).has('delivery')).toBe(false);
  await mail.click();
  mailInput.defaultChecked = true;
  await mail.click();
  mailInput.form?.reset();
  await expect.element(status).toHaveTextContent(':mail');
  expect(mailInput.checked).toBe(true);
  expect(formData(mailInput).get('delivery')).toBe('postal');
});

test('Checkbox does not join independent parent models that share the same form, name, and initial array', async () => {
  const initial = ['news', 'alerts'];
  function parent(option: string) {
    return defineComponent({
      setup() {
        const selected = shallowRef(initial);
        return () => [
          h(Checkbox<string[], undefined, undefined, string>, {
            label: option,
            name: 'topic',
            value: option,
            modelValue: selected.value,
            'onUpdate:modelValue': (next: string[]) => (selected.value = next),
          }),
          h('output', { 'aria-label': `${option} model` }, JSON.stringify(selected.value)),
        ];
      },
    });
  }
  const News = parent('news');
  const Alerts = parent('alerts');
  const view = await render({ render: () => h('form', [h(News), h(Alerts)]) });
  const newsInput = nativeInput(view.getByRole('checkbox', { name: 'news' }).element());
  const alertsInput = nativeInput(view.getByRole('checkbox', { name: 'alerts' }).element());
  expect(formData(newsInput).getAll('topic')).toEqual(initial);
  newsInput.form?.reset();
  await expect
    .element(view.getByRole('status', { name: 'news model' }))
    .toHaveTextContent('["alerts"]');
  await expect
    .element(view.getByRole('status', { name: 'alerts model' }))
    .toHaveTextContent('["news"]');
  expect([newsInput.checked, alertsInput.checked]).toEqual([false, false]);
  expect(formData(newsInput).getAll('topic')).toEqual([]);
  expect(initial).toEqual(['news', 'alerts']);
});

// Wait for the reset task and the following Vue flush, including when it must not emit.
async function settleCheckboxReset() {
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  await nextTick();
}

test('Checkbox leaves a native reset during change at its default checkedness', async () => {
  const view = await render({
    render: () =>
      h('form', [
        h(Checkbox, {
          label: 'News',
          name: 'topic',
          value: 'news',
          checked: false,
          defaultChecked: true,
          onChange: (event: Event) => {
            if (event.currentTarget instanceof HTMLInputElement) event.currentTarget.form?.reset();
          },
        }),
      ]),
  });
  const checkbox = view.getByRole('checkbox', { name: 'News' });
  const input = nativeInput(checkbox.element());
  expect(input.checked).toBe(false);
  expect(formData(input).getAll('topic')).toEqual([]);

  await checkbox.click();
  await settleCheckboxReset();
  expect(input.defaultChecked).toBe(true);
  expect(input.checked).toBe(true);
  expect(formData(input).getAll('topic')).toEqual(['news']);
});

test('Checkbox resets every array option even when the parent recreates loose-equal values on render', async () => {
  const initial = [{ id: 'news' }, { id: 'alerts' }];
  const selected = shallowRef(initial);
  const view = await render({
    render: () =>
      h(
        'form',
        ['news', 'alerts'].map((id) =>
          h(Checkbox<typeof initial, undefined, undefined, { id: string }>, {
            key: id,
            label: id,
            name: 'topic',
            value: { id },
            modelValue: selected.value,
            'onUpdate:modelValue': (next: typeof initial) => (selected.value = next),
          }),
        ),
      ),
  });
  const news = nativeInput(view.getByRole('checkbox', { name: 'news' }).element());
  const alerts = nativeInput(view.getByRole('checkbox', { name: 'alerts' }).element());
  expect([news.checked, alerts.checked]).toEqual([true, true]);
  expect(formData(news).getAll('topic')).toEqual(['[object Object]', '[object Object]']);
  news.form?.reset();
  await settleCheckboxReset();
  expect(selected.value).toEqual([]);
  expect([news.checked, alerts.checked]).toEqual([false, false]);
  expect(formData(news).getAll('topic')).toEqual([]);
  expect(initial).toEqual([{ id: 'news' }, { id: 'alerts' }]);
});

test('Checkbox composes native resets of separate form owners sharing one array in the same turn', async () => {
  const initial = ['news', 'alerts'];
  const selected = shallowRef(initial);
  const view = await render({
    render: () =>
      h(
        'div',
        initial.map((value) =>
          h('form', { key: value }, [
            h(Checkbox<string[], undefined, undefined, string>, {
              label: value,
              name: 'topic',
              value,
              modelValue: selected.value,
              'onUpdate:modelValue': (next: string[]) => (selected.value = next),
            }),
          ]),
        ),
      ),
  });
  const news = nativeInput(view.getByRole('checkbox', { name: 'news' }).element());
  const alerts = nativeInput(view.getByRole('checkbox', { name: 'alerts' }).element());
  expect(news.form).not.toBe(alerts.form);
  expect(formData(news).getAll('topic')).toEqual(['news']);
  expect(formData(alerts).getAll('topic')).toEqual(['alerts']);
  news.form?.reset();
  alerts.form?.reset();
  await settleCheckboxReset();
  expect(selected.value).toEqual([]);
  expect([news.checked, alerts.checked]).toEqual([false, false]);
  expect(formData(news).getAll('topic')).toEqual([]);
  expect(formData(alerts).getAll('topic')).toEqual([]);
  expect(initial).toEqual(['news', 'alerts']);
});

test('Checkbox does not emit a reset no-op over a newer independent parent edit', async () => {
  const news = shallowRef(true);
  const alerts = shallowRef(false);
  const alertUpdates: boolean[] = [];
  const view = await render({
    render: () =>
      h('form', [
        h(Checkbox<boolean>, {
          label: 'News',
          name: 'news',
          modelValue: news.value,
          'onUpdate:modelValue': (next: boolean) => {
            news.value = next;
            alerts.value = true;
          },
        }),
        h(Checkbox<boolean>, {
          label: 'Alerts',
          name: 'alerts',
          modelValue: alerts.value,
          'onUpdate:modelValue': (next: boolean) => {
            alertUpdates.push(next);
            alerts.value = next;
          },
        }),
      ]),
  });
  const newsInput = nativeInput(view.getByRole('checkbox', { name: 'News' }).element());
  const alertsInput = nativeInput(view.getByRole('checkbox', { name: 'Alerts' }).element());
  expect([newsInput.checked, alertsInput.checked]).toEqual([true, false]);
  newsInput.form?.reset();
  await settleCheckboxReset();
  expect(alertUpdates).toEqual([]);
  expect([news.value, alerts.value]).toEqual([false, true]);
  expect([newsInput.checked, alertsInput.checked]).toEqual([false, true]);
  expect([...formData(newsInput)]).toEqual([['alerts', 'on']]);
});

test('Checkbox does not rebase a pending Set reset onto a different loose-equal option', async () => {
  const news = { id: 'news' };
  const alerts = { id: 'alerts' };
  const replacementAlerts = { id: 'alerts' };
  const initial = new Set([news, alerts, replacementAlerts]);
  const selected = shallowRef(initial);
  const updates: (typeof initial)[] = [];
  const view = await render({
    render: () =>
      h(
        'form',
        [news, selected.value.has(news) ? alerts : replacementAlerts].map((value) =>
          h(Checkbox<typeof initial, undefined, undefined, typeof news>, {
            key: value.id,
            label: value.id,
            name: 'topic',
            value,
            modelValue: selected.value,
            'onUpdate:modelValue': (next: typeof initial) => {
              updates.push(next);
              selected.value = next;
            },
          }),
        ),
      ),
  });
  const newsInput = nativeInput(view.getByRole('checkbox', { name: 'news' }).element());
  const alertsInput = nativeInput(view.getByRole('checkbox', { name: 'alerts' }).element());
  expect([newsInput.checked, alertsInput.checked]).toEqual([true, true]);
  newsInput.form?.reset();
  await settleCheckboxReset();
  expect(updates).toHaveLength(1);
  expect(selected.value).not.toBe(initial);
  expect(selected.value.size).toBe(2);
  expect(selected.value.has(alerts)).toBe(true);
  expect(selected.value.has(replacementAlerts)).toBe(true);
  expect(initial.has(news)).toBe(true);
  expect([newsInput.checked, alertsInput.checked]).toEqual([false, true]);
  expect(formData(newsInput).getAll('topic')).toEqual(['[object Object]']);
});

test('Checkbox resets a deep ref Set without changing object keys in a separate form', async () => {
  const news = { id: 'news' };
  const alerts = { id: 'alerts' };
  const initial = new Set([news, alerts]);
  const selected = ref(initial);
  const updates: (typeof initial)[] = [];
  const view = await render({
    render: () =>
      h(
        'div',
        [news, alerts].map((value) =>
          h('form', { key: value.id }, [
            h(Checkbox<typeof initial, undefined, undefined, typeof news>, {
              label: value.id,
              name: value.id,
              value,
              modelValue: selected.value,
              'onUpdate:modelValue': (next: typeof initial) => {
                updates.push(next);
                selected.value = next;
              },
            }),
          ]),
        ),
      ),
  });
  const newsInput = nativeInput(view.getByRole('checkbox', { name: 'news' }).element());
  const alertsInput = nativeInput(view.getByRole('checkbox', { name: 'alerts' }).element());
  expect(newsInput.form).not.toBe(alertsInput.form);
  expect([newsInput.checked, alertsInput.checked]).toEqual([true, true]);
  expect([...formData(newsInput)]).toEqual([['news', '[object Object]']]);
  expect([...formData(alertsInput)]).toEqual([['alerts', '[object Object]']]);

  newsInput.form?.reset();
  await settleCheckboxReset();
  expect([newsInput.checked, alertsInput.checked]).toEqual([false, true]);
  expect([...formData(newsInput)]).toEqual([]);
  expect([...formData(alertsInput)]).toEqual([['alerts', '[object Object]']]);
  expect(updates).toHaveLength(1);
  const replacement = toRaw(selected.value);
  expect(replacement).toBe(updates[0]);
  expect(replacement).not.toBe(initial);
  expect(replacement.size).toBe(1);
  expect(replacement.has(alerts)).toBe(true);
  expect(initial.size).toBe(2);
  expect(initial.has(news)).toBe(true);
  expect(initial.has(alerts)).toBe(true);
});

test('Checkbox resets Set options when a peer update changes positive zero to negative zero', async () => {
  const initial = new Set([1, 0, NaN]);
  const selected = shallowRef(initial);
  const updates: (typeof initial)[] = [];
  const view = await render({
    render: () => {
      const zero = selected.value.has(1) ? 0 : -0;
      return h(
        'form',
        [
          { name: 'peer', label: 'Peer', value: 1 },
          {
            name: 'zero',
            label: Object.is(zero, -0) ? 'Negative zero' : 'Positive zero',
            value: zero,
          },
          { name: 'nan', label: 'Not a number', value: NaN },
        ].map(({ name, label, value }) =>
          h(Checkbox<typeof initial, undefined, undefined, number>, {
            key: name,
            label,
            name,
            value,
            modelValue: selected.value,
            'onUpdate:modelValue': (next: typeof initial) => {
              updates.push(next);
              selected.value = next;
            },
          }),
        ),
      );
    },
  });
  const peer = nativeInput(view.getByRole('checkbox', { name: 'Peer' }).element());
  const zero = nativeInput(view.getByRole('checkbox', { name: 'Positive zero' }).element());
  const nan = nativeInput(view.getByRole('checkbox', { name: 'Not a number' }).element());
  expect([peer.checked, zero.checked, nan.checked]).toEqual([true, true, true]);
  expect([...formData(peer)]).toEqual([
    ['peer', '1'],
    ['zero', '0'],
    ['nan', 'NaN'],
  ]);

  peer.form?.reset();
  await settleCheckboxReset();
  expect(view.getByRole('checkbox', { name: 'Negative zero' }).element()).toBe(zero);
  expect(updates.map((next) => [...next])).toEqual([[0, NaN], [NaN], []]);
  expect(selected.value.size).toBe(0);
  expect([peer.checked, zero.checked, nan.checked]).toEqual([false, false, false]);
  expect([...formData(peer)]).toEqual([]);
  expect([...initial]).toEqual([1, 0, NaN]);
});

test('Checkbox ignores canceled and unmounted fields while applying another native reset in the same turn', async () => {
  const visible = shallowRef(true);
  const selected = shallowRef(['canceled', 'unmounted', 'live']);
  const updates: string[][] = [];
  const view = await render({
    render: () =>
      h(
        'div',
        ['canceled', 'unmounted', 'live'].map((value) =>
          h('form', { key: value }, [
            value !== 'unmounted' || visible.value
              ? h(Checkbox<string[], undefined, undefined, string>, {
                  label: value,
                  name: 'topic',
                  value,
                  modelValue: selected.value,
                  'onUpdate:modelValue': (next: string[]) => {
                    updates.push(next);
                    selected.value = next;
                  },
                })
              : null,
          ]),
        ),
      ),
  });
  const canceled = nativeInput(view.getByRole('checkbox', { name: 'canceled' }).element());
  const unmounted = nativeInput(view.getByRole('checkbox', { name: 'unmounted' }).element());
  const live = nativeInput(view.getByRole('checkbox', { name: 'live' }).element());
  canceled.form?.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  canceled.form?.reset();
  unmounted.form?.reset();
  live.form?.reset();
  expect([canceled.checked, unmounted.checked, live.checked]).toEqual([true, false, false]);
  visible.value = false;
  await settleCheckboxReset();
  expect(unmounted.isConnected).toBe(false);
  expect(updates).toEqual([['canceled', 'unmounted']]);
  expect(selected.value).toEqual(['canceled', 'unmounted']);
  expect(formData(canceled).getAll('topic')).toEqual(['canceled']);
  expect(formData(live).getAll('topic')).toEqual([]);
});

test('Checkbox respects canceled resets, newer native or parent edits, and a subsequent form owner change', async () => {
  const selection = shallowRef<string[]>(['news', 'alerts']);
  const owner = shallowRef('initial-reset-owner');
  const updates: string[][] = [];
  const view = await render({
    render: () =>
      h('div', [
        h('form', { id: 'initial-reset-owner' }),
        h('form', { id: 'alternate-reset-owner' }),
        ...['news', 'alerts'].map((value) =>
          h(Checkbox<string[], undefined, undefined, string>, {
            key: value,
            label: value,
            name: 'topic',
            value,
            form: owner.value,
            modelValue: selection.value,
            'onUpdate:modelValue': (next: string[]) => {
              updates.push(next);
              selection.value = next;
            },
          }),
        ),
      ]),
  });
  const news = nativeInput(view.getByRole('checkbox', { name: 'news' }).element());
  const alerts = nativeInput(view.getByRole('checkbox', { name: 'alerts' }).element());
  const form = news.form;
  if (!form) throw new Error('Expected a form owner');
  // Make a newer native edit produce an array update after the reset.
  news.defaultChecked = true;
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  form.reset();
  await settleCheckboxReset();
  expect(updates).toEqual([]);
  expect(formData(news).getAll('topic')).toEqual(['news', 'alerts']);

  form.reset();
  news.click();
  await settleCheckboxReset();
  expect(updates).toEqual([['alerts']]);
  expect(selection.value).toEqual(['alerts']);
  expect([news.checked, alerts.checked]).toEqual([false, true]);
  expect(formData(news).getAll('topic')).toEqual(['alerts']);

  form.reset();
  selection.value = ['news', 'alerts', 'newer parent edit'];
  await settleCheckboxReset();
  expect(updates).toHaveLength(1);
  expect(selection.value).toEqual(['news', 'alerts', 'newer parent edit']);
  expect([news.checked, alerts.checked]).toEqual([true, true]);
  expect(formData(news).getAll('topic')).toEqual(['news', 'alerts']);

  form.reset();
  owner.value = 'alternate-reset-owner';
  await settleCheckboxReset();
  expect(updates).toHaveLength(1);
  expect(news.form?.id).toBe('alternate-reset-owner');
  expect(alerts.form).toBe(news.form);
  expect(view.getByRole('checkbox', { name: 'news' }).element()).toBe(news);
  expect(formData(news).getAll('topic')).toEqual(['news', 'alerts']);
  expect(new FormData(form).getAll('topic')).toEqual([]);

  news.form?.reset();
  await settleCheckboxReset();
  expect(updates).toEqual([['alerts'], ['news', 'newer parent edit']]);
  expect(selection.value).toEqual(['news', 'newer parent edit']);
  expect([news.checked, alerts.checked]).toEqual([true, false]);
  expect(formData(news).getAll('topic')).toEqual(['news']);
});

test('Checkbox restores a prop-only or declined scalar model after native reset without change events', async () => {
  const updates: boolean[] = [];
  const changes: Event[] = [];
  const view = await render({
    render: () =>
      h('form', [
        h(Checkbox<boolean>, { label: 'Prop only', name: 'prop-only', modelValue: true }),
        h(Checkbox<boolean>, {
          label: 'Declined update',
          name: 'declined',
          modelValue: true,
          'onUpdate:modelValue': (next: boolean) => updates.push(next),
          onChange: (event: Event) => changes.push(event),
        }),
      ]),
  });
  const propOnly = nativeInput(view.getByRole('checkbox', { name: 'Prop only' }).element());
  const declined = nativeInput(view.getByRole('checkbox', { name: 'Declined update' }).element());
  propOnly.form?.reset();
  expect([propOnly.checked, declined.checked]).toEqual([false, false]);
  await settleCheckboxReset();
  expect(updates).toEqual([false]);
  expect(changes).toEqual([]);
  expect([propOnly.checked, declined.checked]).toEqual([true, true]);
  expect([...formData(propOnly)]).toEqual([
    ['prop-only', 'on'],
    ['declined', 'on'],
  ]);
});

test('unbound Checkbox updates native reset defaults without overwriting dirty checkedness', async () => {
  const form = document.createElement('form');
  form.id = 'checkbox-owner';
  document.body.append(form);
  const updatesDefault = shallowRef(false);
  try {
    const view = await render({
      render: () =>
        h('div', [
          h(Checkbox, {
            label: 'News',
            form: form.id,
            name: 'topic',
            value: 'news',
            defaultChecked: true,
          }),
          h(Checkbox, {
            label: 'Updates',
            form: form.id,
            name: 'topic',
            value: 'updates',
            defaultChecked: updatesDefault.value,
          }),
          h(Checkbox, {
            label: 'Events',
            form: form.id,
            name: 'topic',
            value: 'events',
            checked: true,
            defaultChecked: false,
            disabled: true,
          }),
        ]),
    });
    const news = view.getByRole('checkbox', { name: 'News' });
    const updates = view.getByRole('checkbox', { name: 'Updates' });
    const events = view.getByRole('checkbox', { name: 'Events' });
    expect(nativeInput(news.element()).form).toBe(form);
    expect(nativeInput(news.element()).defaultChecked).toBe(true);
    const updatesInput = nativeInput(updates.element());
    expect(updatesInput.defaultChecked).toBe(false);
    expect(nativeInput(events.element()).defaultChecked).toBe(false);
    await expect.element(news).toBeChecked();
    await expect.element(updates).not.toBeChecked();
    await expect.element(events).toBeChecked();
    await expect.element(events).toBeDisabled();
    expect(new FormData(form).getAll('topic')).toEqual(['news']);

    await news.click();
    await updates.click();
    await expect.element(updates).toBeChecked();
    await updates.click();
    updatesDefault.value = true;
    await nextTick();
    expect(updates.element()).toBe(updatesInput);
    expect(updatesInput.defaultChecked).toBe(true);
    expect(updatesInput.checked).toBe(false);
    expect(new FormData(form).getAll('topic')).toEqual([]);

    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    form.reset();
    expect(new FormData(form).getAll('topic')).toEqual([]);
    await expect.element(events).toBeChecked();
    form.reset();
    await expect.element(news).toBeChecked();
    await expect.element(updates).toBeChecked();
    await expect.element(events).not.toBeChecked();
    expect(new FormData(form).getAll('topic')).toEqual(['news', 'updates']);
  } finally {
    form.remove();
  }
});
