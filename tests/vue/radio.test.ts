import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { createSSRApp, h, nextTick, shallowRef } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { render } from 'vitest-browser-vue';
import Radio, { RadioGroup } from '@dads-ui/vue/radio';
import Example from '../../apps/docs/src/examples/vue/radio.vue';

function nativeInput(element: Element) {
  if (!(element instanceof HTMLInputElement)) throw new Error('Expected a native input');
  return element;
}

function formData(input: HTMLInputElement) {
  if (!input.form) throw new Error('Expected an input with a form owner');
  return new FormData(input.form);
}

test('Radio example validates, uses native arrows, and submits only the selected method', async () => {
  const view = await render(Example);
  const group = view.getByRole('group', { name: '書類の受け取り方法（必須）' });
  const mail = group.getByRole('radio', { name: '郵送' });
  const counter = group.getByRole('radio', { name: '窓口' });
  const delivery = group.getByRole('radio', { name: /宅配/ });
  const submit = view.getByRole('button', { name: '選択内容を確認' });
  const input = nativeInput(mail.element());
  expect(input.type).toBe('radio');
  expect(input.name).toBe('method');
  expect(input.value).toBe('mail');
  expect(formData(input).getAll('method')).toEqual([]);
  await expect.element(mail).toHaveStyle({ width: '20px', borderTopWidth: '2px' });
  await expect.element(delivery).toBeDisabled();

  await submit.click();
  await expect.element(mail).toHaveFocus();
  await expect.element(mail).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(counter)
    .toHaveAccessibleDescription('受け取り方法を選択してください。 いずれか1つを選んでください。');
  await userEvent.keyboard('{Space}');
  await expect.element(mail).toBeChecked();
  await expect.element(mail).not.toHaveAttribute('aria-invalid');
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(counter).toHaveFocus();
  await expect.element(counter).toBeChecked();
  await expect.element(mail).not.toBeChecked();
  expect(formData(input).getAll('method')).toEqual(['counter']);
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(mail).toHaveFocus();
  await expect.element(mail).toBeChecked();
  await group.getByText('窓口', { exact: true }).click();
  await group.getByText('宅配（受付終了）', { exact: true }).click({ force: true });
  await expect.element(delivery).not.toBeChecked();
  expect(formData(input).getAll('method')).toEqual(['counter']);
  await submit.click();
  await expect.element(view.getByRole('status')).toHaveTextContent('受け取り方法：窓口');
});

test('RadioGroup exposes native labels and reactive descriptions without overriding explicit validity', async () => {
  const groupId = shallowRef<string>();
  const disabled = shallowRef(false);
  const error = shallowRef<string | undefined>('Choose a method.');
  const exposed = shallowRef<{ input: HTMLInputElement | null } | null>(null);
  const view = await render({
    render: () => [
      h('p', { id: 'mail-note' }, 'Postal delivery.'),
      h('p', { id: 'group-note' }, 'Required for this request.'),
      h(
        RadioGroup,
        {
          label: 'Fallback group label',
          id: groupId.value,
          disabled: disabled.value,
          supportText: 'Select one.',
          errorText: error.value,
          'aria-describedby': 'group-note',
        },
        {
          label: () => h('strong', 'Receiving method'),
          default: () => [
            h(
              Radio,
              {
                ref: exposed,
                id: 'mail-option',
                label: 'Fallback radio label',
                name: 'method',
                value: 'mail',
                'data-choice': 'mail',
                'aria-describedby': 'mail-note',
                'aria-invalid': false,
                size: 'lg',
                class: { 'rounded-none': true },
              },
              { label: () => h('em', 'Mail') },
            ),
            h(Radio, { label: 'Counter', name: 'method', value: 'counter', size: 'md' }),
          ],
        },
      ),
    ],
  });
  const group = view.getByRole('group', { name: 'Receiving method' });
  const mail = group.getByRole('radio', { name: 'Mail' });
  const counter = group.getByRole('radio', { name: 'Counter' });
  const input = nativeInput(mail.element());
  const fieldset = group.element();
  const generatedId = fieldset.id;
  expect(fieldset.tagName).toBe('FIELDSET');
  expect(fieldset.firstElementChild?.tagName).toBe('LEGEND');
  expect(fieldset.firstElementChild?.querySelector('strong')?.textContent).toBe('Receiving method');
  expect(input.labels?.[0]?.htmlFor).toBe('mail-option');
  expect(input.labels?.[0]?.querySelector('em')?.textContent).toBe('Mail');
  expect(nativeInput(counter.element()).id).not.toBe('');
  expect(exposed.value?.input).toBe(input);
  await expect.element(mail).toHaveAttribute('data-choice', 'mail');
  await expect.element(mail).toHaveStyle({ width: '36px', borderRadius: '0px' });
  await expect.element(counter).toHaveStyle({ width: '26px' });
  await expect.element(mail).toHaveAttribute('aria-invalid', 'false');
  await expect.element(counter).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(mail)
    .toHaveAttribute(
      'aria-describedby',
      `mail-note ${generatedId}-error ${generatedId}-support group-note`,
    );
  await expect
    .element(mail)
    .toHaveAccessibleDescription(
      'Postal delivery. Choose a method. Select one. Required for this request.',
    );

  groupId.value = 'receiving-method';
  error.value = undefined;
  disabled.value = true;
  await nextTick();
  expect(mail.element()).toBe(input);
  await expect.element(mail).toBeDisabled();
  await expect.element(counter).not.toHaveAttribute('aria-invalid');
  await expect
    .element(mail)
    .toHaveAttribute('aria-describedby', 'mail-note receiving-method-support group-note');
});

test('Radio uses native defaults, readonly and disabled semantics with only an update listener', async () => {
  const updates: string[] = [];
  const events: Event[] = [];
  const view = await render({
    render: () =>
      h('form', [
        h(Radio, { label: 'Mail', name: 'method', value: 'mail', defaultChecked: true }),
        h(Radio, {
          label: 'Counter',
          name: 'method',
          value: 'counter',
          readonly: true,
          'onUpdate:modelValue': (value: string) => updates.push(value),
          onChange: (event: Event) => events.push(event),
        }),
        h(Radio, { label: 'Delivery', name: 'method', value: 'delivery', disabled: true }),
        h('button', { type: 'reset' }, 'Reset'),
      ]),
  });
  const mail = view.getByRole('radio', { name: 'Mail' });
  const counter = view.getByRole('radio', { name: 'Counter' });
  const delivery = view.getByRole('radio', { name: 'Delivery' });
  const input = nativeInput(counter.element());
  expect(nativeInput(mail.element()).defaultChecked).toBe(true);
  expect(input.readOnly).toBe(true);
  await expect.element(counter).toBeEnabled();
  await expect.element(mail).toBeChecked();
  await userEvent.tab();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(counter).toHaveFocus();
  await expect.element(counter).toBeChecked();
  expect(updates).toEqual(['counter']);
  expect(events.map(({ target }) => target)).toEqual([input]);
  expect(formData(input).getAll('method')).toEqual(['counter']);
  nativeInput(delivery.element()).focus();
  await expect.element(counter).toHaveFocus();
  await expect.element(delivery).not.toBeChecked();
  await view.getByRole('button', { name: 'Reset' }).click();
  await expect.element(mail).toBeChecked();
  await expect.element(counter).not.toBeChecked();
  expect(counter.element()).toBe(input);
  expect(formData(input).getAll('method')).toEqual(['mail']);
  expect(updates).toEqual(['counter']);
});

test('Radio keeps the selected peer when mounting a controlled option with a different default', async () => {
  const showCounter = shallowRef(false);
  const view = await render({
    render: () =>
      h('form', [
        h(Radio, { label: 'Mail', name: 'method', value: 'mail', modelValue: 'mail' }),
        showCounter.value
          ? h(Radio, {
              label: 'Counter',
              name: 'method',
              value: 'counter',
              modelValue: 'mail',
              defaultChecked: true,
            })
          : null,
      ]),
  });
  const mail = nativeInput(view.getByRole('radio', { name: 'Mail' }).element());
  expect(formData(mail).getAll('method')).toEqual(['mail']);

  showCounter.value = true;
  await nextTick();
  const counter = nativeInput(view.getByRole('radio', { name: 'Counter' }).element());
  expect(counter.defaultChecked).toBe(true);
  expect(counter.checked).toBe(false);
  expect(mail.checked).toBe(true);
  expect(formData(mail).getAll('method')).toEqual(['mail']);
});

test('Radio renders the controlled selection and hydrates with an independent native reset default', async () => {
  const controlled = shallowRef(true);
  const app = {
    render: () =>
      h('form', [
        h(Radio, {
          label: 'Mail',
          name: 'method',
          value: 'mail',
          ...(controlled.value ? { modelValue: 'mail' } : {}),
        }),
        h(Radio, {
          label: 'Counter',
          name: 'method',
          value: 'counter',
          defaultChecked: true,
          ...(controlled.value ? { modelValue: 'mail' } : {}),
        }),
        h('button', { type: 'reset' }, 'Reset'),
      ]),
  };
  const container = document.createElement('div');
  container.innerHTML = await renderToString(createSSRApp(app));
  document.body.append(container);
  const clientApp = createSSRApp(app);
  let mounted = false;
  try {
    const mail = nativeInput(container.querySelector('input[value="mail"]') ?? container);
    const counter = nativeInput(container.querySelector('input[value="counter"]') ?? container);
    expect(mail.hasAttribute('checked')).toBe(true);
    expect(counter.hasAttribute('checked')).toBe(false);
    expect(formData(mail).getAll('method')).toEqual(['mail']);

    clientApp.mount(container);
    mounted = true;
    await nextTick();
    expect(container.querySelector('input[value="mail"]')).toBe(mail);
    expect(container.querySelector('input[value="counter"]')).toBe(counter);
    expect(mail.defaultChecked).toBe(false);
    expect(counter.defaultChecked).toBe(true);
    expect(formData(mail).getAll('method')).toEqual(['mail']);

    controlled.value = false;
    await nextTick();
    expect(formData(mail).getAll('method')).toEqual(['mail']);
    const form = mail.form;
    if (!form) throw new Error('Expected a hydrated form');
    form.reset();
    expect(formData(mail).getAll('method')).toEqual(['counter']);
  } finally {
    if (mounted) clientApp.unmount();
    container.remove();
  }
});

test('Radio reconciles declined updates, external models and reset without remounting', async () => {
  const method = shallowRef<string>();
  const accept = shallowRef(false);
  const attempts: string[] = [];
  function update(value: string) {
    attempts.push(value);
    if (accept.value) method.value = value;
  }
  const view = await render({
    render: () =>
      h('form', [
        h(Radio, {
          label: 'Mail',
          name: 'method',
          value: 'mail',
          defaultChecked: true,
          modelValue: method.value,
          'onUpdate:modelValue': update,
        }),
        h(Radio, {
          label: 'Counter',
          name: 'method',
          value: 'counter',
          modelValue: method.value,
          'onUpdate:modelValue': update,
          onChange: (event: Event) => event.stopPropagation(),
        }),
        h('input', { type: 'radio', 'aria-label': 'Other', name: 'method', value: 'other' }),
        h('button', { type: 'reset' }, 'Reset'),
      ]),
  });
  const mail = view.getByRole('radio', { name: 'Mail' });
  const counter = view.getByRole('radio', { name: 'Counter' });
  const other = view.getByRole('radio', { name: 'Other' });
  const input = nativeInput(counter.element());
  await expect.element(mail).not.toBeChecked();
  await counter.click();
  await expect.poll(() => attempts).toEqual(['counter']);
  await expect.element(counter).not.toBeChecked();
  await expect.element(counter).toHaveFocus();
  expect(formData(input).getAll('method')).toEqual([]);

  method.value = 'mail';
  await expect.element(mail).toBeChecked();
  input.click();
  await nextTick();
  expect(attempts).toEqual(['counter', 'counter']);
  expect(formData(input).getAll('method')).toEqual(['mail']);
  expect(nativeInput(mail.element()).checked).toBe(true);
  expect(input.checked).toBe(false);
  const otherInput = nativeInput(other.element());
  otherInput.click();
  await nextTick();
  expect(formData(input).getAll('method')).toEqual(['mail']);
  expect(otherInput.checked).toBe(false);

  accept.value = true;
  await counter.click();
  await expect.element(counter).toBeChecked();
  expect(method.value).toBe('counter');
  await view.getByRole('button', { name: 'Reset' }).click();
  await expect.element(counter).toBeChecked();
  await expect.element(mail).not.toBeChecked();
  expect(formData(input).getAll('method')).toEqual(['counter']);
  expect(counter.element()).toBe(input);
  expect(attempts).toEqual(['counter', 'counter', 'counter']);
});

test('Radio supports checked independently of the native default and groups by name and form owner', async () => {
  const checked = shallowRef<boolean | undefined>(false);
  const view = await render({
    render: () => [
      h('form', { id: 'requested-method' }, [
        h(Radio, { label: 'Different name', name: 'contact', value: 'mail' }),
        h('button', { type: 'reset' }, 'Reset'),
      ]),
      h(Radio, {
        label: 'Mail',
        form: 'requested-method',
        name: 'method',
        value: 'mail',
        defaultChecked: true,
        checked: checked.value,
      }),
      h('form', h(Radio, { label: 'Other mail', name: 'method', value: 'mail' })),
    ],
  });
  const mail = view.getByRole('radio', { name: 'Mail', exact: true });
  const other = view.getByRole('radio', { name: 'Other mail' });
  const reset = view.getByRole('button', { name: 'Reset' });
  const input = nativeInput(mail.element());
  expect(input.defaultChecked).toBe(true);
  await mail.click();
  await expect.element(mail).not.toBeChecked();
  await reset.click();
  await expect.element(mail).not.toBeChecked();
  expect(formData(input).getAll('method')).toEqual([]);

  checked.value = true;
  await expect.element(mail).toBeChecked();
  await other.click();
  await expect.element(mail).toBeChecked();
  await expect.element(other).toBeChecked();
  await view.getByRole('radio', { name: 'Different name' }).click();
  expect(formData(input).getAll('method')).toEqual(['mail']);
  expect(formData(input).getAll('contact')).toEqual(['mail']);

  checked.value = undefined;
  await nextTick();
  input.checked = false;
  await reset.click();
  await expect.element(mail).toBeChecked();
  expect(mail.element()).toBe(input);
});
