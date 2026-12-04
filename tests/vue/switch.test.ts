import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h, nextTick, ref } from 'vue';
import { render } from 'vitest-browser-vue';
import Switch, { SwitchMode } from '@dads-ui/vue/switch';
import Example from '../../apps/docs/src/examples/vue/switch.vue';
import { fieldName } from './field-name';

function nativeForm(element: Element) {
  if (!(element instanceof HTMLFormElement)) throw new Error('Expected a native form');
  return element;
}

function checkbox(form: HTMLFormElement, name: string) {
  for (const control of form.elements) {
    if (
      control instanceof HTMLInputElement &&
      control.type === 'checkbox' &&
      control.name === name
    ) {
      return control;
    }
  }
  throw new Error(`Expected a native checkbox named ${name}`);
}

const modes = [
  { label: 'Short', value: 'short' },
  { label: 'Full', value: 'full' },
] as const;

test('Switch changes the example immediately on Enter, Space and label click without submitting', async () => {
  const view = await render(Example);
  const form = nativeForm(view.getByRole('form', { name: '表示設定' }).element());
  const toggle = view.getByRole('switch', { name: 'ふりがな表示' });
  const label = view.getByText('ふりがな表示', { exact: true });
  const rubyText = view.getByText('しんせい', { exact: true });
  const submissions: Event[] = [];
  form.addEventListener('submit', (event) => submissions.push(event));
  form.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') form.requestSubmit();
  });

  await expect.element(toggle).toHaveAttribute('type', 'button');
  await expect.element(toggle).not.toBeChecked();
  await expect
    .element(toggle)
    .toHaveAccessibleDescription('見出しのふりがなの表示を切り替えます。');
  expect(toggle.element().querySelector(':scope > span[aria-hidden="true"]')).toHaveStyle({
    width: '56px',
  });
  expect(new FormData(form).has('furigana')).toBe(false);

  await userEvent.tab();
  await expect.element(toggle).toHaveFocus();
  await expect.element(toggle).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.keyboard('{Enter}');
  await expect.element(toggle).toBeChecked();
  await expect.element(toggle).toHaveAccessibleName('ふりがな表示');
  await expect.element(rubyText).toBeVisible();
  expect(new FormData(form).get('furigana')).toBe('visible');

  const repeat = new KeyboardEvent('keydown', {
    key: 'Enter',
    repeat: true,
    bubbles: true,
    cancelable: true,
  });
  expect(toggle.element().dispatchEvent(repeat)).toBe(false);
  await expect.element(toggle).toBeChecked();
  expect(submissions).toEqual([]);
  await userEvent.keyboard('{Space}');
  await expect.element(toggle).not.toBeChecked();
  await expect.element(rubyText).not.toBeInTheDocument();
  expect(new FormData(form).has('furigana')).toBe(false);

  expect(label.element()).toBeInstanceOf(HTMLLabelElement);
  await label.click();
  await expect.element(toggle).toBeChecked();
  expect(submissions).toEqual([]);
});

test('SwitchMode has two focusable, complementary switches and submits its current mode', async () => {
  const view = await render(Example);
  const form = nativeForm(view.getByRole('form', { name: '表示設定' }).element());
  const group = view.getByRole('group', { name: '説明の長さ' });
  const short = group.getByRole('switch', { name: '短い' });
  const full = group.getByRole('switch', { name: '詳しい' });
  const submissions: Event[] = [];
  form.addEventListener('submit', (event) => submissions.push(event));

  expect(group.element().tagName).toBe('FIELDSET');
  expect(group.element().firstElementChild?.tagName).toBe('LEGEND');
  const thumb = group.element().querySelector(':scope span[aria-hidden="true"] > span > span');
  expect(thumb).toHaveStyle({ left: '0px' });
  await expect.element(short).toHaveAttribute('type', 'button');
  await expect.element(full).toHaveAttribute('type', 'button');
  await expect.element(short).toBeChecked();
  await expect.element(full).not.toBeChecked();
  expect(new FormData(form).getAll('description')).toEqual(['short']);

  await userEvent.tab();
  await expect.element(view.getByRole('switch', { name: 'ふりがな表示' })).toHaveFocus();
  await userEvent.tab();
  await expect.element(short).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(short).not.toBeChecked();
  await expect.element(full).toBeChecked();
  expect(thumb).toHaveStyle({ left: '32px' });
  await expect
    .element(view.getByText('必要な書類をそろえて、窓口または郵送で提出します。'))
    .toBeVisible();
  expect(new FormData(form).getAll('description')).toEqual(['full']);

  await userEvent.tab();
  await expect.element(full).toHaveFocus();
  await userEvent.keyboard('{Space}');
  await expect.element(short).toBeChecked();
  await expect.element(full).not.toBeChecked();
  await expect.element(view.getByText('書類を提出します。', { exact: true })).toBeVisible();
  await full.click();
  await expect.element(full).toBeChecked();
  expect(new FormData(form).getAll('description')).toEqual(['full']);
  expect(submissions).toEqual([]);
});

test('Switch uses native validation for required preferences but preserves read-only and disabled semantics', async () => {
  const submissions: FormData[] = [];
  const view = await render({
    render: () =>
      h(
        'form',
        {
          'aria-label': 'Preferences',
          onSubmit(event: SubmitEvent) {
            event.preventDefault();
            if (event.currentTarget instanceof HTMLFormElement)
              submissions.push(new FormData(event.currentTarget));
          },
        },
        [
          h('p', { id: 'about-backups' }, 'Only stored locally.'),
          h(
            Switch,
            {
              label: 'Backup fallback label',
              id: 'backups',
              name: 'backups',
              class: ['rounded-none'],
              supportText: 'Use backups.',
              errorText: 'Turn backups on.',
              required: true,
              ...{ 'aria-disabled': 'true' },
              'aria-describedby': 'about-backups',
            },
            { label: () => h('strong', 'Backups') },
          ),
          h(Switch, { label: 'Alerts', name: 'alerts', required: true, readonly: true }),
          h(Switch, { label: 'Sync', name: 'sync', readonly: true, defaultChecked: true }),
          h(Switch, {
            label: 'Updates',
            name: 'updates',
            disabled: true,
            defaultChecked: true,
            ...{ 'aria-disabled': 'false' },
          }),
          h('button', { type: 'submit' }, 'Save'),
        ],
      ),
  });
  const form = nativeForm(view.getByRole('form', { name: 'Preferences' }).element());
  const backups = view.getByRole('switch', { name: fieldName('Backups') });
  const alerts = view.getByRole('switch', { name: fieldName('Alerts') });
  const sync = view.getByRole('switch', { name: fieldName('Sync') });
  const updates = view.getByRole('switch', { name: fieldName('Updates') });
  const save = view.getByRole('button', { name: 'Save' });

  expect(form.querySelector('label[for="backups"] strong')?.textContent).toBe('Backups');
  await expect.element(backups).not.toHaveAttribute('aria-disabled');
  await expect.element(backups).toHaveAttribute('aria-required', 'true');
  await expect.element(backups).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(backups)
    .toHaveAccessibleDescription('Turn backups on. Use backups. Only stored locally.');
  await expect.element(backups).toHaveClass('rounded-none');
  expect(checkbox(form, 'backups').validity.valueMissing).toBe(true);
  await expect.element(alerts).toHaveAttribute('aria-readonly', 'true');
  await expect.element(alerts).not.toHaveAttribute('aria-required');
  expect(checkbox(form, 'alerts').required).toBe(false);
  await expect.element(updates).toBeDisabled();
  await expect.element(updates).not.toHaveAttribute('aria-disabled', 'false');
  await updates.click({ force: true });
  await expect.element(updates).toBeChecked();

  await save.click();
  await expect.element(backups).toHaveFocus();
  expect(submissions).toHaveLength(0);
  await userEvent.keyboard('{Enter}');
  await expect.element(backups).toBeChecked();
  expect(checkbox(form, 'backups').validity.valueMissing).toBe(false);
  expect(submissions).toHaveLength(0);

  await userEvent.tab();
  await expect.element(alerts).toHaveFocus();
  await userEvent.keyboard('{Enter}{Space}');
  await alerts.click();
  await expect.element(alerts).not.toBeChecked();
  await userEvent.tab();
  await expect.element(sync).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(sync).toBeChecked();
  await userEvent.tab();
  await expect.element(save).toHaveFocus();
  expect(submissions).toHaveLength(0);
  await save.click();
  expect(submissions.map((data) => [...data])).toEqual([
    [
      ['backups', 'on'],
      ['sync', 'on'],
    ],
  ]);
});

test('Switch defers external-form reset and cancellable checked changes to the SDK', async () => {
  const model = ref<boolean>();
  const cancelModelChange = ref(false);
  const changeReasons: string[] = [];
  const unboundUpdates: boolean[] = [];
  const view = await render({
    render: () =>
      h('div', [
        h('form', { id: 'switch-owner', 'aria-label': 'Switch settings' }, [
          h('button', { type: 'reset' }, 'Reset'),
        ]),
        h(Switch, {
          label: 'Unbound',
          form: 'switch-owner',
          name: 'unbound',
          defaultChecked: true,
          onCheckedChange: (_, details) => changeReasons.push(details.reason),
          'onUpdate:modelValue': (value: boolean) => unboundUpdates.push(value),
        }),
        h(Switch, {
          label: 'Bound',
          form: 'switch-owner',
          name: 'bound',
          modelValue: model.value,
          'onUpdate:modelValue': (value: boolean) => {
            model.value = value;
          },
          onCheckedChange: (_, details) => {
            if (cancelModelChange.value) details.cancel();
          },
          onKeydownCapture: (event: KeyboardEvent) => {
            if (event.key === 'Enter') event.preventDefault();
          },
        }),
      ]),
  });
  const form = nativeForm(view.getByRole('form', { name: 'Switch settings' }).element());
  const unbound = view.getByRole('switch', { name: 'Unbound' });
  const bound = view.getByRole('switch', { name: 'Bound' });
  await expect.element(unbound).toBeChecked();
  await expect.element(bound).not.toBeChecked();
  expect(checkbox(form, 'unbound').form).toBe(form);
  expect(new FormData(form).getAll('unbound')).toEqual(['on']);

  await userEvent.tab();
  await userEvent.tab();
  await userEvent.tab();
  await expect.element(bound).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(bound).not.toBeChecked();
  expect(model.value).toBeUndefined();

  cancelModelChange.value = true;
  await bound.click();
  await expect.element(bound).not.toBeChecked();
  expect(model.value).toBeUndefined();
  expect(new FormData(form).has('bound')).toBe(false);
  cancelModelChange.value = false;
  await bound.click();
  await expect.element(bound).toBeChecked();
  expect(model.value).toBe(true);
  await unbound.click();
  await expect.element(unbound).not.toBeChecked();
  expect(new FormData(form).has('unbound')).toBe(false);

  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await view.getByRole('button', { name: 'Reset' }).click();
  await expect.element(unbound).not.toBeChecked();
  expect(changeReasons).toEqual(['press']);
  await view.getByRole('button', { name: 'Reset' }).click();
  await expect.element(unbound).toBeChecked();
  await expect.element(bound).toBeChecked();
  expect(changeReasons).toEqual(['press', 'reset']);
  expect(unboundUpdates).toEqual([false, true]);
  expect([...new FormData(form)]).toEqual([
    ['unbound', 'on'],
    ['bound', 'on'],
  ]);

  model.value = false;
  await nextTick();
  await expect.element(bound).not.toBeChecked();
  expect(new FormData(form).has('bound')).toBe(false);
});

test.each(['modelValue', 'checked'] as const)(
  'Switch remains controlled when the bound %s is undefined',
  async (prop) => {
    const model = ref<boolean>();
    const requested: boolean[] = [];
    let acceptUpdates = false;
    const view = await render({
      render: () =>
        h('form', { 'aria-label': 'Controlled preference' }, [
          h(Switch, {
            label: 'Preference',
            name: 'preference',
            [prop]: model.value,
            [`onUpdate:${prop}`]: (value: boolean) => {
              requested.push(value);
              if (acceptUpdates) model.value = value;
            },
          }),
        ]),
    });
    const form = nativeForm(view.getByRole('form', { name: 'Controlled preference' }).element());
    const toggle = view.getByRole('switch', { name: 'Preference' });
    await expect.element(toggle).not.toBeChecked();
    expect(new FormData(form).has('preference')).toBe(false);

    await toggle.click();
    expect(requested).toEqual([true]);
    expect(model.value).toBeUndefined();
    await expect.element(toggle).not.toBeChecked();
    expect(new FormData(form).has('preference')).toBe(false);

    acceptUpdates = true;
    await toggle.click();
    await expect.element(toggle).toBeChecked();
    expect(model.value).toBe(true);
    expect(new FormData(form).get('preference')).toBe('on');

    model.value = undefined;
    await expect.element(toggle).not.toBeChecked();
    expect(new FormData(form).has('preference')).toBe(false);
  },
);

test('SwitchMode inherits group feedback and disabled state, including its external form value', async () => {
  const model = ref('full');
  const disabled = ref(false);
  const error = ref('Check your preference.');
  const view = await render({
    render: () =>
      h('div', [
        h('form', { id: 'mode-owner', 'aria-label': 'Mode settings' }),
        h(
          SwitchMode,
          {
            label: 'Fallback mode label',
            id: 'mode',
            name: 'description',
            form: 'mode-owner',
            options: modes,
            modelValue: model.value,
            disabled: disabled.value,
            ...{ 'aria-disabled': disabled.value ? 'false' : 'true' },
            supportText: 'Choose the copy length.',
            errorText: error.value,
            'onUpdate:modelValue': (value: string) => {
              model.value = value;
            },
          },
          { label: () => h('strong', 'Copy length') },
        ),
        h('button', { type: 'button' }, 'Next'),
      ]),
  });
  const form = nativeForm(view.getByRole('form', { name: 'Mode settings' }).element());
  const group = view.getByRole('group', { name: 'Copy length' });
  const short = group.getByRole('switch', { name: 'Short' });
  const full = group.getByRole('switch', { name: 'Full' });
  expect(group.element().querySelector('legend strong')?.textContent).toBe('Copy length');
  await expect.element(group).not.toHaveAttribute('aria-disabled');
  for (const control of [short, full]) {
    await expect.element(control).toHaveAttribute('aria-invalid', 'true');
    await expect
      .element(control)
      .toHaveAccessibleDescription('Check your preference. Choose the copy length.');
  }
  await expect.element(full).toBeChecked();
  expect(new FormData(form).getAll('description')).toEqual(['full']);
  await full.click();
  await expect.element(short).toBeChecked();
  expect(new FormData(form).getAll('description')).toEqual(['short']);

  disabled.value = true;
  error.value = '';
  await expect.element(group).not.toHaveAttribute('aria-disabled');
  await expect.element(short).toBeChecked();
  await expect.element(full).not.toBeChecked();
  for (const control of [short, full]) {
    await expect.element(control).toBeDisabled();
    await expect.element(control).not.toHaveAttribute('aria-invalid');
    await expect.element(control).toHaveAccessibleDescription('Choose the copy length.');
  }
  await userEvent.tab();
  await expect.element(view.getByRole('button', { name: 'Next' })).toHaveFocus();
  expect(new FormData(form).has('description')).toBe(false);
  expect(full.element()).toBeInstanceOf(HTMLButtonElement);
  await full.click({ force: true });
  expect(model.value).toBe('short');
});

test('SwitchMode keeps a declined, prop-only, or reset value parent-owned and omits an unnamed field', async () => {
  const mode = ref('short');
  const requested: string[] = [];
  const view = await render({
    render: () =>
      h('form', { 'aria-label': 'Mode preferences' }, [
        h(SwitchMode, {
          label: 'Named',
          options: modes,
          name: 'mode',
          modelValue: mode.value,
          'onUpdate:modelValue': (value: string) => requested.push(value),
        }),
        h(SwitchMode, {
          label: 'Prop only',
          options: modes,
          name: 'prop-only',
          modelValue: 'short',
        }),
        h(SwitchMode, { label: 'Unnamed', options: modes, modelValue: 'short' }),
        h('button', { type: 'reset' }, 'Reset modes'),
      ]),
  });
  const form = nativeForm(view.getByRole('form', { name: 'Mode preferences' }).element());
  const named = view.getByRole('group', { name: 'Named' });
  const propOnly = view.getByRole('group', { name: 'Prop only' });
  const unnamed = view.getByRole('group', { name: 'Unnamed' });

  expect(unnamed.element().querySelector('input')).toBeNull();
  expect([...new FormData(form)]).toEqual([
    ['mode', 'short'],
    ['prop-only', 'short'],
  ]);
  await named.getByRole('switch', { name: 'Full' }).click();
  expect(requested).toEqual(['full']);
  await expect.element(named.getByRole('switch', { name: 'Short' })).toBeChecked();
  expect(new FormData(form).get('mode')).toBe('short');

  await propOnly.getByRole('switch', { name: 'Short' }).click();
  await expect.element(propOnly.getByRole('switch', { name: 'Short' })).toBeChecked();
  await expect.element(propOnly.getByRole('switch', { name: 'Full' })).not.toBeChecked();
  expect(new FormData(form).get('prop-only')).toBe('short');

  mode.value = 'full';
  await expect.element(named.getByRole('switch', { name: 'Full' })).toBeChecked();
  await view.getByRole('button', { name: 'Reset modes' }).click();
  await expect.element(named.getByRole('switch', { name: 'Full' })).toBeChecked();
  expect(requested).toEqual(['full']);
  expect([...new FormData(form)]).toEqual([
    ['mode', 'full'],
    ['prop-only', 'short'],
  ]);
});

test('Switch and SwitchMode preserve external form ownership through a disabled ancestor fieldset', async () => {
  const disabled = ref(true);
  const mode = ref('short');
  const view = await render({
    render: () =>
      h('div', [
        h('form', { id: 'external-owner', 'aria-label': 'External owner' }),
        h('fieldset', { disabled: disabled.value }, [
          h('legend', 'External preferences'),
          h(Switch, {
            label: 'Enabled at start',
            name: 'toggle',
            form: 'external-owner',
            defaultChecked: true,
          }),
          h(SwitchMode, {
            label: 'Length',
            name: 'mode',
            form: 'external-owner',
            options: modes,
            modelValue: mode.value,
            'onUpdate:modelValue': (value: string) => (mode.value = value),
          }),
        ]),
        h('button', { type: 'button' }, 'Next field'),
      ]),
  });
  const form = nativeForm(view.getByRole('form', { name: 'External owner' }).element());
  const toggle = view.getByRole('switch', { name: 'Enabled at start' });
  const short = view.getByRole('switch', { name: 'Short' });
  const full = view.getByRole('switch', { name: 'Full' });
  const next = view.getByRole('button', { name: 'Next field' });

  expect(checkbox(form, 'toggle').form).toBe(form);
  expect([...new FormData(form)]).toEqual([]);
  for (const control of [toggle, short, full]) await expect.element(control).toBeDisabled();
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await toggle.click({ force: true });
  await full.click({ force: true });
  await expect.element(toggle).toBeChecked();
  await expect.element(short).toBeChecked();

  disabled.value = false;
  for (const control of [toggle, short, full]) await expect.element(control).toBeEnabled();
  expect([...new FormData(form)]).toEqual([
    ['toggle', 'on'],
    ['mode', 'short'],
  ]);
  await toggle.click();
  await full.click();
  expect([...new FormData(form)]).toEqual([['mode', 'full']]);
});
