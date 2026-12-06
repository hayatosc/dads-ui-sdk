import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { computed, h, shallowRef } from 'vue';
import { render } from 'vitest-browser-vue';
import { Select } from '@dads-ui/vue/select';
import Example from '../../apps/docs/src/examples/vue/select.vue';
import SelectForm from './SelectForm.vue';
import SelectResetForm from './SelectResetForm.vue';
import { fieldName } from './field-name';

function nativeSelect(element: Element) {
  if (!(element instanceof HTMLSelectElement)) throw new Error('Expected a native select');
  return element;
}

function nativeSelectTarget(event: Event) {
  if (!(event.currentTarget instanceof HTMLSelectElement)) {
    throw new Error('Expected a native select event');
  }
  return event.currentTarget;
}

const options = () => [h('option', 'Online'), h('option', 'Counter')];

function afterNativeReset(form: HTMLFormElement) {
  // Include the task queued by the capture listener, even in tests expecting no update.
  return new Promise<void>((resolve) => {
    form.addEventListener('reset', () => setTimeout(resolve, 0), { once: true });
  });
}

async function renderResetForm(props: InstanceType<typeof SelectResetForm>['$props'] = {}) {
  const view = await render(SelectResetForm, { props });
  const field = view.getByRole('combobox', { name: fieldName('都道府県') });
  const select = nativeSelect(field.element());
  const primary = view.getByRole('form', { name: 'Primary form' }).element();
  const alternate = view.getByRole('form', { name: 'Alternate form' }).element();
  if (!(primary instanceof HTMLFormElement) || !(alternate instanceof HTMLFormElement)) {
    throw new Error('Expected native forms');
  }
  expect(primary.contains(select)).toBe(false);
  expect(select.form).toBe(primary);
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  const model = view.getByRole('status');
  expect(model.element().textContent).toBe('Model: 東京都');
  expect(new FormData(primary).get('prefecture')).toBe('東京都');
  return { view, field, select, primary, alternate, model };
}

test('Select forwards native attrs and associates its label, error and support text', async () => {
  const focused: (EventTarget | null)[] = [];
  const view = await render<typeof Select<string>>(Select, {
    props: {
      label: 'Office',
      required: true,
      supportText: 'Choose your location.',
      errorText: 'Choose an active office.',
      class: ['rounded-none'],
    },
    attrs: {
      name: 'office',
      autocomplete: 'off',
      'aria-describedby': 'context',
      'aria-invalid': false,
      onFocus: (event: FocusEvent) => focused.push(event.currentTarget),
    },
    slots: { label: () => h('strong', 'Regional office'), default: options },
  });
  const field = view.getByRole('combobox', { name: fieldName('Regional office') });
  const select = nativeSelect(field.element());
  const { id } = select;
  const label = select.labels?.[0];
  expect(id).not.toBe('');
  expect(label?.htmlFor).toBe(id);
  await view.getByText('Regional office', { exact: true }).click();
  await expect.element(field).toHaveFocus();
  expect(focused).toEqual([select]);
  expect(select.required).toBe(true);
  await expect.element(view.getByText('※必須', { exact: true })).toBeVisible();
  await expect.element(field).toHaveAttribute('name', 'office');
  await expect.element(field).toHaveAttribute('autocomplete', 'off');
  await expect
    .element(field)
    .toHaveAttribute('aria-describedby', `${id}-error ${id}-support context`);
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(field)
    .toHaveAccessibleDescription('Choose an active office. Choose your location.');
  await expect
    .element(field)
    .toHaveStyle({ height: '56px', paddingRight: '40px', borderRadius: '0px' });
  expect(select.nextElementSibling).toBeInstanceOf(SVGElement);
  expect(select.nextElementSibling?.getAttribute('aria-hidden')).toBe('true');

  await view.rerender({ id: 'office', errorText: '', blockSize: 'sm' });
  expect(label?.htmlFor).toBe('office');
  await expect.element(field).toHaveAttribute('id', 'office');
  await expect.element(field).toHaveAttribute('aria-describedby', 'office-support context');
  await expect.element(field).toHaveAttribute('aria-invalid', 'false');
  await expect.element(field).toHaveStyle({ height: '40px' });
  await expect.element(view.getByText('Choose an active office.')).not.toBeInTheDocument();
});

test('Select v-model supports an initially undefined value and native numeric options', async () => {
  const view = await render(SelectForm);
  const field = view.getByRole('combobox', { name: 'Year' });
  const select = nativeSelect(field.element());
  const output = view.getByRole('status', { name: 'Year model' });
  await expect.element(field).toHaveValue('');
  await expect.element(output).toHaveTextContent('Model: empty (undefined)');
  await userEvent.tab();
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('2024');
  await expect.element(output).toHaveTextContent('Model: 2024 (number)');
  if (!select.form) throw new Error('Expected form owner');
  expect(new FormData(select.form).get('year')).toBe('2024');

  await view.getByRole('button', { name: 'Next year' }).click();
  await expect.element(field).toHaveValue('2026');
  await expect.element(field).toHaveFocus();
  expect(field.element()).toBe(select);
});

test('Select v-model.number emits a number for a string option without leaking modifiers', async () => {
  const view = await render(SelectForm);
  const field = view.getByRole('combobox', { name: 'Start year' });
  const select = nativeSelect(field.element());
  await expect.element(field).not.toHaveAttribute('modelmodifiers');
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('2024');
  await expect
    .element(view.getByRole('status', { name: 'Start year model' }))
    .toHaveTextContent('Model: 2024 (number)');
  if (!select.form) throw new Error('Expected form owner');
  expect(new FormData(select.form).get('startYear')).toBe('2024');
});

test('Select keeps the .number alias chosen by keyboard and restores it when a later edit is declined', async () => {
  const view = await render<typeof SelectForm>(SelectForm, {
    props: { numericAliases: true },
  });
  const field = view.getByRole('combobox', { name: 'Start year' });
  const select = nativeSelect(field.element());
  const form = select.form;
  if (!form) throw new Error('Expected form owner');
  const alias = select.options[2];
  expect(alias?.value).toBe('01');
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(view.getByRole('status', { name: 'Start year model' }).element().textContent?.trim()).toBe(
    'Model: 1 (number)',
  );
  expect(select.selectedOptions[0]).toBe(alias);
  expect([...new FormData(form)]).toEqual([['startYear', '01']]);

  await view.rerender({ numericAliases: true, declineStartYearValue: 2025 });
  expect(select.selectedOptions[0]).toBe(alias);
  select.value = '2025';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await expect.element(field).toHaveValue('01');
  expect(select.selectedOptions[0]).toBe(alias);
  expect([...new FormData(form)]).toEqual([['startYear', '01']]);
});

test('Select restores an accepted .number alias after a declined same-turn change', async () => {
  const view = await render(SelectForm, {
    props: { numericAliases: true, declineStartYearValue: 2025 },
  });
  const select = nativeSelect(view.getByRole('combobox', { name: 'Start year' }).element());
  const form = select.form;
  if (!form) throw new Error('Expected form owner');
  const canonical = select.options[1];
  const alias = select.options[2];
  expect(canonical?.value).toBe('1');
  expect(canonical?.disabled).toBe(true);
  expect(alias?.value).toBe('01');
  expect(alias?.disabled).toBe(false);
  const entries: FormDataEntryValue[][] = [];
  form.addEventListener('change', () => entries.push(new FormData(form).getAll('startYear')));

  select.value = '01';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  select.value = '2025';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  expect(entries).toEqual([['01'], ['2025']]);
  expect(select.selectedOptions[0]).toBe(select.options[3]);

  await expect
    .element(view.getByRole('status', { name: 'Start year model' }))
    .toHaveTextContent('Model: 1 (number)');
  await expect.poll(() => select.selectedOptions[0]).toBe(alias);
  expect([...new FormData(form)]).toEqual([['startYear', '01']]);
});

test('Select displays and submits an initial missing model without adopting its fallback', async () => {
  const model = shallowRef('retired');
  const updates: string[] = [];
  const view = await render({
    setup: () => () =>
      h('form', [
        h(
          Select<string>,
          {
            label: '受付方法',
            name: 'reception',
            required: true,
            modelValue: model.value,
            'onUpdate:modelValue': (value: string) => {
              updates.push(value);
              model.value = value;
            },
          },
          () => [h('option', 'オンライン'), h('option', '窓口')],
        ),
      ]),
  });
  const select = nativeSelect(
    view.getByRole('combobox', { name: fieldName('受付方法') }).element(),
  );
  const form = select.form;
  const online = select.options[0];
  if (!form || !online) throw new Error('Expected form owner and fallback option');
  expect(select.selectedOptions[0]).toBe(online);
  expect(select.selectedOptions[0]?.textContent).toBe('オンライン');
  expect(select.validity.valueMissing).toBe(false);
  expect([...new FormData(form)]).toEqual([['reception', 'オンライン']]);
  expect(online.defaultSelected).toBe(false);
  expect(model.value).toBe('retired');
  expect(updates).toEqual([]);

  const implicit = afterNativeReset(form);
  form.reset();
  await implicit;
  expect(select.selectedOptions[0]).toBe(online);
  expect(model.value).toBe('retired');
  expect(updates).toEqual([]);

  // The same option is a real reset default once it has a selected attribute.
  online.defaultSelected = true;
  const authored = afterNativeReset(form);
  form.reset();
  await authored;
  expect(select.selectedOptions[0]).toBe(online);
  expect(model.value).toBe('オンライン');
  expect(updates).toEqual(['オンライン']);
});

test('Select keeps the enabled empty DADS prompt for an unmatched required model', async () => {
  const model = shallowRef('retired');
  const updates: string[] = [];
  const view = await render({
    setup: () => () =>
      h('form', [
        h(
          Select<string>,
          {
            label: '受付方法',
            name: 'reception',
            required: true,
            modelValue: model.value,
            'onUpdate:modelValue': (value: string) => {
              updates.push(value);
              model.value = value;
            },
          },
          () => [
            h('option', { value: '' }, '選択してください'),
            h('option', { value: '1' }, 'オンライン'),
            h('option', { value: '2' }, '窓口'),
          ],
        ),
      ]),
  });
  const field = view.getByRole('combobox', { name: fieldName('受付方法') });
  const select = nativeSelect(field.element());
  const form = select.form;
  const prompt = select.options[0];
  if (!form || !prompt) throw new Error('Expected form owner and prompt option');

  const expectPrompt = () => {
    expect(select.selectedOptions[0]).toBe(prompt);
    expect(prompt.textContent).toBe('選択してください');
    expect(prompt.disabled).toBe(false);
    expect(prompt.defaultSelected).toBe(false);
    expect(select.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);
    expect([...new FormData(form)]).toEqual([['reception', '']]);
  };
  expectPrompt();
  expect(model.value).toBe('retired');
  expect(updates).toEqual([]);

  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('1');
  expect(select.selectedOptions[0]?.textContent).toBe('オンライン');
  expect(form.checkValidity()).toBe(true);
  expect([...new FormData(form)]).toEqual([['reception', '1']]);
  expect(model.value).toBe('1');
  expect(updates).toEqual(['1']);

  model.value = 'missing';
  await expect.element(field).toHaveValue('');
  expectPrompt();
  expect(model.value).toBe('missing');
  expect(updates).toEqual(['1']);
});

test('Select falls back after option removal and restores a returning exact disabled match', async () => {
  const model = shallowRef('retired');
  const exact = shallowRef<'enabled' | 'absent' | 'disabled'>('enabled');
  const updates: string[] = [];
  let acceptEdits = false;
  const view = await render({
    setup: () => () =>
      h('form', [
        h(
          Select<string>,
          {
            label: '受付方法',
            name: 'reception',
            required: true,
            modelValue: model.value,
            'onUpdate:modelValue': (value: string) => {
              updates.push(value);
              if (acceptEdits) model.value = value;
            },
          },
          () => [
            h('option', { key: 'unavailable', disabled: true }, '取扱停止'),
            ...(exact.value === 'absent'
              ? []
              : [
                  h(
                    'option',
                    { key: 'retired', value: 'retired', disabled: exact.value === 'disabled' },
                    '旧窓口',
                  ),
                ]),
            h('option', { key: 'online' }, 'オンライン'),
            h('option', { key: 'counter', selected: true }, '窓口'),
          ],
        ),
      ]),
  });
  const field = view.getByRole('combobox', { name: fieldName('受付方法') });
  const select = nativeSelect(field.element());
  const form = select.form;
  if (!form) throw new Error('Expected form owner');
  expect(select.value).toBe('retired');
  expect([...new FormData(form)]).toEqual([['reception', 'retired']]);
  expect(updates).toEqual([]);

  exact.value = 'absent';
  await expect.element(field).toHaveValue('オンライン');
  expect(select.selectedOptions[0]?.textContent).toBe('オンライン');
  expect(select.validity.valueMissing).toBe(false);
  expect([...new FormData(form)]).toEqual([['reception', 'オンライン']]);
  expect(model.value).toBe('retired');
  expect(updates).toEqual([]);

  select.focus();
  await userEvent.keyboard('{End}');
  await expect.element(field).toHaveValue('オンライン');
  expect(updates).toEqual(['窓口']);
  expect(model.value).toBe('retired');
  expect([...new FormData(form)]).toEqual([['reception', 'オンライン']]);

  const settled = afterNativeReset(form);
  form.reset();
  expect(select.value).toBe('窓口');
  await settled;
  expect(select.value).toBe('オンライン');
  expect(updates).toEqual(['窓口', '窓口']);
  expect(model.value).toBe('retired');
  expect([...new FormData(form)]).toEqual([['reception', 'オンライン']]);

  exact.value = 'disabled';
  await expect.element(field).toHaveValue('retired');
  expect(select.selectedOptions[0]?.textContent).toBe('旧窓口');
  expect(select.selectedOptions[0]?.disabled).toBe(true);
  expect(select.validity.valueMissing).toBe(false);
  expect([...new FormData(form)]).toEqual([]);
  expect(updates).toEqual(['窓口', '窓口']);

  acceptEdits = true;
  await userEvent.keyboard('{End}');
  await expect.element(field).toHaveValue('窓口');
  expect(model.value).toBe('窓口');
  expect(updates).toEqual(['窓口', '窓口', '窓口']);
  expect([...new FormData(form)]).toEqual([['reception', '窓口']]);
  expect(field.element()).toBe(select);
  await expect.element(field).toHaveFocus();
});

test.each(['without an edit', 'after a declined edit'] as const)(
  'Select does not remember an implicitly reset fallback as an accepted .number alias %s',
  async (sequence) => {
    const showExact = shallowRef(false);
    const updates: number[] = [];
    const view = await render({
      setup: () => () =>
        h('form', [
          h(
            Select<number>,
            {
              label: 'Office',
              name: 'office',
              required: true,
              modelValue: 1,
              modelModifiers: { number: true },
              'onUpdate:modelValue': (value: number) => updates.push(value),
            },
            () => [
              h('option', { key: 'fallback', value: '01' }, 'Fallback'),
              ...(showExact.value ? [h('option', { key: 'exact', value: 1 }, 'Exact')] : []),
              h('option', { key: 'edit', value: 2 }, 'Edit'),
            ],
          ),
        ]),
    });
    const field = view.getByRole('combobox', { name: fieldName('Office') });
    const select = nativeSelect(field.element());
    const form = select.form;
    if (!form) throw new Error('Expected form owner');
    expect(select.value).toBe('01');
    const expectedUpdates = sequence === 'after a declined edit' ? [2] : [];
    if (sequence === 'after a declined edit') {
      select.value = '2';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      expect(select.value).toBe('2');
    }
    const implicit = afterNativeReset(form);
    form.reset();
    await implicit;
    expect(select.value).toBe('01');
    expect(updates).toEqual(expectedUpdates);

    showExact.value = true;
    await expect.element(field).toHaveValue('1');
    expect([...new FormData(form)]).toEqual([['office', '1']]);
    expect(updates).toEqual(expectedUpdates);
  },
);

test('Select treats a prop-only undefined modelValue as bound and clears without losing focus', async () => {
  const form = document.createElement('form');
  form.id = 'bound-select-form';
  document.body.append(form);
  try {
    const view = await render<typeof Select<string>>(Select, {
      props: { label: 'Reception', modelValue: undefined, defaultValue: 'Counter' },
      attrs: { form: form.id, name: 'reception' },
      slots: { default: options },
    });
    const field = view.getByRole('combobox', { name: fieldName('Reception') });
    const select = nativeSelect(field.element());
    expect(select.selectedIndex).toBe(-1);
    expect(new FormData(form).has('reception')).toBe(false);

    await view.rerender({ modelValue: 'Counter' });
    await expect.element(field).toHaveValue('Counter');
    expect(new FormData(form).get('reception')).toBe('Counter');
    select.focus();
    const settled = afterNativeReset(form);
    form.reset();
    expect(select.value).toBe('Online');
    await settled;
    expect(select.value).toBe('Counter');
    expect(new FormData(form).get('reception')).toBe('Counter');
    await view.rerender({ modelValue: undefined });
    expect(field.element()).toBe(select);
    await expect.element(field).toHaveFocus();
    expect(select.selectedIndex).toBe(-1);
    expect(new FormData(form).has('reception')).toBe(false);
  } finally {
    form.remove();
  }
});

test.each(['keyboard', 'programmatic', 'programmatic followed by synthetic input'] as const)(
  'Select restores a prop-only placeholder after a %s change sequence',
  async (source) => {
    const view = await render({
      setup: () => () =>
        h('form', [
          h(
            Select<string>,
            {
              label: 'Office',
              name: 'city',
              required: true,
              modelValue: undefined,
              defaultValue: 'Kyoto',
            },
            () => [
              h('option', { value: '', selected: true, disabled: true }, 'Choose a city'),
              h('option', 'Tokyo'),
              h('option', 'Kyoto'),
            ],
          ),
        ]),
    });
    const field = view.getByRole('combobox', { name: fieldName('Office') });
    const select = nativeSelect(field.element());
    const form = select.form;
    if (!form) throw new Error('Expected form owner');
    const placeholder = select.options[0];
    expect(placeholder?.defaultSelected).toBe(true);
    expect(select.options[2]?.defaultSelected).toBe(false);
    expect(select.selectedOptions[0]).toBe(placeholder);
    expect(select.validity.valueMissing).toBe(true);
    expect([...new FormData(form)]).toEqual([]);

    const observed: unknown[] = [];
    const observe = (at: string) => (event: Event) => {
      observed.push([at, event.type, event.isTrusted, select.value, [...new FormData(form)]]);
    };
    select.addEventListener('input', observe('target'));
    select.addEventListener('change', observe('target'));
    form.addEventListener('change', observe('form'));
    select.focus();
    if (source === 'keyboard') await userEvent.keyboard('{ArrowDown}');
    else {
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      if (source === 'programmatic followed by synthetic input') {
        select.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    await expect.element(field).toHaveValue('');
    expect(observed).toEqual([
      ...(source === 'keyboard' ? [['target', 'input', true, 'Tokyo', [['city', 'Tokyo']]]] : []),
      ['target', 'change', source === 'keyboard', 'Tokyo', [['city', 'Tokyo']]],
      ['form', 'change', source === 'keyboard', 'Tokyo', [['city', 'Tokyo']]],
      ...(source === 'programmatic followed by synthetic input'
        ? [['target', 'input', false, 'Tokyo', [['city', 'Tokyo']]]]
        : []),
    ]);
    expect(select.selectedOptions[0]).toBe(placeholder);
    expect(select.validity.valueMissing).toBe(true);
    expect([...new FormData(form)]).toEqual([]);
    await expect.element(field).toHaveFocus();
  },
);

test.each(['prop-only', 'observer', 'declining setter'] as const)(
  'Select restores the exact placeholder after a same-value edit (%s)',
  async (binding) => {
    const updates: string[] = [];
    const observe = (value: string) => {
      updates.push(value);
    };
    const view = await render({
      setup() {
        const model = computed({ get: (): string => '', set: observe });
        const decline = (value: string) => {
          model.value = value;
        };
        const listener = binding === 'observer' ? observe : decline;
        return () =>
          h('form', [
            h(
              Select<string>,
              {
                label: 'Office',
                name: 'city',
                required: true,
                modelValue: binding === 'declining setter' ? model.value : '',
                ...(binding === 'prop-only' ? {} : { 'onUpdate:modelValue': listener }),
              },
              () => [
                h('option', { value: '', disabled: true }, 'Choose a city'),
                h('option', { value: '' }, 'No preference'),
              ],
            ),
          ]);
      },
    });
    const select = nativeSelect(
      view.getByRole('combobox', { name: fieldName('Office') }).element(),
    );
    const form = select.form;
    if (!form) throw new Error('Expected form owner');
    const [placeholder, duplicate] = select.options;
    expect(placeholder?.disabled).toBe(true);
    expect(duplicate?.disabled).toBe(false);
    expect(select.selectedOptions[0]).toBe(placeholder);
    expect(select.validity.valueMissing).toBe(true);
    expect([...new FormData(form)]).toEqual([]);
    const entries: [HTMLOptionElement | undefined, boolean, FormDataEntryValue[]][] = [];
    form.addEventListener('change', () => {
      entries.push([
        select.selectedOptions[0],
        select.validity.valueMissing,
        new FormData(form).getAll('city'),
      ]);
    });

    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(entries).toEqual([[duplicate, false, ['']]]);
    expect(updates).toEqual(binding === 'prop-only' ? [] : ['']);
    await expect.poll(() => select.selectedOptions[0]).toBe(placeholder);
    expect(select.value).toBe('');
    expect(select.validity.valueMissing).toBe(true);
    expect([...new FormData(form)]).toEqual([]);
  },
);

test.each([
  { source: 'keyboard', response: 'decline', expectedIndex: 0, expected: '' },
  { source: 'programmatic', response: 'decline', expectedIndex: 0, expected: '' },
  { source: 'keyboard', response: 'replace', expectedIndex: 3, expected: '京都府' },
  { source: 'programmatic', response: 'replace', expectedIndex: 3, expected: '京都府' },
  { source: 'keyboard with input capture', response: 'decline', expectedIndex: 0, expected: '' },
] as const)(
  'Select reconciles a $response response after $source change notification',
  async ({ source, response, expectedIndex, expected }) => {
    const notifications: unknown[] = [];
    const captureInput = source === 'keyboard with input capture';
    const keyboard = source !== 'programmatic';
    const view = await render(SelectResetForm, {
      props: {
        response,
        clearErrorOnInput: true,
        captureInput,
        onModelUpdate: (value: string) => notifications.push(['model', value]),
        onNativeInput: (event: Event) => {
          notifications.push(['input', event.isTrusted, nativeSelectTarget(event).value]);
        },
        onNativeChange: (event: Event) => {
          notifications.push(['change', event.isTrusted, nativeSelectTarget(event).value]);
        },
      },
    });
    const field = view.getByRole('combobox', { name: fieldName('都道府県') });
    const select = nativeSelect(field.element());
    const form = select.form;
    if (!form) throw new Error('Expected form owner');
    expect(select.selectedOptions[0]).toBe(select.options[0]);
    expect(select.validity.valueMissing).toBe(true);
    expect([...new FormData(form)]).toEqual([]);

    document.addEventListener(
      'change',
      (event) => {
        notifications.push(['document', event.isTrusted, select.value, [...new FormData(form)]]);
      },
      { once: true },
    );
    select.focus();
    if (keyboard) await userEvent.keyboard('{ArrowDown}');
    else {
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    await expect.element(field).toHaveValue(expected);
    expect(notifications).toEqual([
      ...(keyboard ? [['input', true, '東京都']] : []),
      ['model', '東京都'],
      ['change', keyboard, '東京都'],
      ['document', keyboard, '東京都', [['prefecture', '東京都']]],
    ]);
    expect(view.getByRole('status').element().textContent).toBe(`Model: ${expected || 'empty'}`);
    if (keyboard) await expect.element(field).not.toHaveAttribute('aria-describedby');
    expect(select.selectedOptions[0]).toBe(select.options[expectedIndex]);
    expect(select.validity.valueMissing).toBe(!expected);
    expect([...new FormData(form)]).toEqual(expected ? [['prefecture', expected]] : []);
  },
);

test('Select v-model follows a real reset of its reassigned external owner, not synthetic or canceled resets', async () => {
  const updates: string[] = [];
  const inputs: Event[] = [];
  const changes: Event[] = [];
  const { view, field, select, primary, alternate, model } = await renderResetForm({
    onModelUpdate: (value) => updates.push(value),
    onNativeInput: (event) => inputs.push(event),
    onNativeChange: (event) => changes.push(event),
  });
  expect(updates).toEqual(['東京都']);
  expect(inputs).toHaveLength(1);
  expect(changes).toHaveLength(1);
  await view.rerender({ alternateOwner: true });
  expect(select.form).toBe(alternate);
  select.focus();

  const oldOwner = afterNativeReset(primary);
  primary.reset();
  await oldOwner;
  expect(new FormData(primary).has('prefecture')).toBe(false);
  expect(select.value).toBe('東京都');

  // With the DOM out of sync, treating either event as a reset would emit an update.
  select.value = '神奈川県';
  const synthetic = new Event('reset', { bubbles: true, cancelable: true });
  const syntheticSettled = afterNativeReset(alternate);
  expect(alternate.dispatchEvent(synthetic)).toBe(true);
  expect(synthetic.isTrusted).toBe(false);
  await syntheticSettled;
  expect(select.value).toBe('神奈川県');
  expect(updates).toEqual(['東京都']);

  const canceled = afterNativeReset(alternate);
  alternate.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  alternate.reset();
  await canceled;
  expect(select.value).toBe('神奈川県');
  expect(updates).toEqual(['東京都']);
  expect(model.element().textContent).toBe('Model: 東京都');
  select.value = '東京都';
  expect(new FormData(alternate).get('prefecture')).toBe('東京都');

  let trusted = false;
  alternate.addEventListener('reset', (event) => (trusted = event.isTrusted), { once: true });
  const settled = afterNativeReset(alternate);
  alternate.reset();
  expect(trusted).toBe(true);
  expect(select.selectedOptions[0]).toBe(select.options[0]);
  expect(select.selectedOptions[0]?.defaultSelected).toBe(true);
  expect(select.selectedOptions[0]?.disabled).toBe(true);
  expect(new FormData(alternate).has('prefecture')).toBe(false);
  await settled;
  expect(updates).toEqual(['東京都', '']);
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedOptions[0]).toBe(select.options[0]);
  expect(select.validity.valueMissing).toBe(true);
  expect(new FormData(alternate).has('prefecture')).toBe(false);
  expect(inputs).toHaveLength(1);
  expect(changes).toHaveLength(1);
  expect(field.element()).toBe(select);
  await expect.element(field).toHaveFocus();
});

test('Select honors in-dispatch cancellation but not late preventDefault on form.reset()', async () => {
  const updates: string[] = [];
  const { select, primary, model } = await renderResetForm({
    onModelUpdate: (value) => updates.push(value),
  });
  updates.length = 0;

  const canceled = afterNativeReset(primary);
  primary.addEventListener('reset', (event) => event.preventDefault(), {
    capture: true,
    once: true,
  });
  primary.reset();
  await canceled;
  expect(updates).toEqual([]);
  expect(model.element().textContent).toBe('Model: 東京都');
  expect(new FormData(primary).get('prefecture')).toBe('東京都');

  let lateCancellation = false;
  window.addEventListener(
    'reset',
    (event) => {
      expect(event.isTrusted).toBe(true);
      queueMicrotask(() => {
        event.preventDefault();
        lateCancellation = event.defaultPrevented;
      });
    },
    { capture: true, once: true },
  );
  const settled = afterNativeReset(primary);
  primary.reset();
  expect(select.selectedOptions[0]).toBe(select.options[0]);
  expect(lateCancellation).toBe(false);
  await settled;
  expect(lateCancellation).toBe(true);
  expect(updates).toEqual(['']);
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedOptions[0]).toBe(select.options[0]);
  expect(new FormData(primary).has('prefecture')).toBe(false);
});

test('Select does not infer a reset update from an unchanged authored fallback when cancellation timing is ambiguous', async () => {
  const model = shallowRef('retired');
  const updates: string[] = [];
  const view = await render({
    setup: () => () =>
      h('form', [
        h(
          Select<string>,
          {
            label: 'Reception',
            name: 'reception',
            required: true,
            modelValue: model.value,
            'onUpdate:modelValue': (value: string) => {
              updates.push(value);
              model.value = value;
            },
          },
          () => [h('option', { selected: true }, 'Online'), h('option', 'Counter')],
        ),
      ]),
  });
  const select = nativeSelect(
    view.getByRole('combobox', { name: fieldName('Reception') }).element(),
  );
  const form = select.form;
  const fallback = select.options[0];
  if (!form || !fallback) throw new Error('Expected form owner and authored fallback');
  const expectNativeDefault = () => {
    expect(select.form).toBe(form);
    expect(select.selectedOptions[0]).toBe(fallback);
    expect(fallback.defaultSelected).toBe(true);
    expect(select.validity.valid).toBe(true);
    expect([...new FormData(form)]).toEqual([['reception', 'Online']]);
  };
  expectNativeDefault();
  expect(updates).toEqual([]);

  for (const timing of ['in dispatch', 'late'] as const) {
    const settled = afterNativeReset(form);
    const cancellationPhases: number[] = [];
    window.addEventListener(
      'reset',
      (event) => {
        expect(event.isTrusted).toBe(true);
        const cancel = () => {
          event.preventDefault();
          expect(event.defaultPrevented).toBe(true);
          cancellationPhases.push(event.eventPhase);
        };
        if (timing === 'in dispatch') cancel();
        else queueMicrotask(cancel);
      },
      { capture: true, once: true },
    );
    form.reset();
    expect(cancellationPhases).toEqual(timing === 'in dispatch' ? [Event.CAPTURING_PHASE] : []);
    expectNativeDefault();
    await settled;
    expect(cancellationPhases).toEqual([
      timing === 'in dispatch' ? Event.CAPTURING_PHASE : Event.NONE,
    ]);
    expectNativeDefault();
    expect(model.value).toBe('retired');
    expect(updates).toEqual([]);
  }

  const uncanceled = afterNativeReset(form);
  form.reset();
  await uncanceled;
  expectNativeDefault();
  expect(model.value).toBe('Online');
  expect(updates).toEqual(['Online']);
});

test('Select preserves the disabled default option when an enabled option shares its value', async () => {
  const updates: string[] = [];
  const { view, select, primary, alternate, model } = await renderResetForm({
    duplicateDefault: true,
    onModelUpdate: (value) => updates.push(value),
  });
  const [enabledOption, defaultOption] = select.options;
  expect(enabledOption?.value).toBe(defaultOption?.value);
  expect(enabledOption?.disabled).toBe(false);
  expect(defaultOption?.disabled).toBe(true);
  const settled = afterNativeReset(primary);
  primary.reset();
  expect(select.selectedOptions[0]).toBe(defaultOption);
  await settled;
  expect(updates).toEqual(['東京都', '']);
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedOptions[0]).toBe(defaultOption);
  expect(new FormData(primary).has('prefecture')).toBe(false);

  await view.rerender({ alternateOwner: true });
  expect(select.form).toBe(alternate);
  expect(select.selectedOptions[0]).toBe(defaultOption);
  expect(new FormData(alternate).has('prefecture')).toBe(false);

  await view.rerender({ response: 'decline' });
  const nextDefault = select.options[2];
  if (!nextDefault) throw new Error('Expected a different native reset default');
  nextDefault.defaultSelected = true;
  const declined = afterNativeReset(alternate);
  alternate.reset();
  expect(select.selectedOptions[0]).toBe(nextDefault);
  await declined;
  expect(updates).toEqual(['東京都', '', '東京都']);
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedOptions[0]).toBe(defaultOption);
  expect(new FormData(alternate).has('prefecture')).toBe(false);
});

test('Select keeps the enabled duplicate selected by keyboard when the parent declines edit and reset', async () => {
  const updates: string[] = [];
  const changes: Event[] = [];
  const { view, select, primary, model } = await renderResetForm({
    duplicateEdit: true,
    onModelUpdate: (value) => updates.push(value),
    onNativeChange: (event) => changes.push(event),
  });
  const [disabled, defaultOption, enabled] = select.options;
  expect(disabled?.value).toBe(enabled?.value);
  expect(disabled?.disabled).toBe(true);
  expect(enabled?.disabled).toBe(false);
  expect(defaultOption?.defaultSelected).toBe(true);
  expect(changes.map((event) => event.isTrusted)).toEqual([true]);
  expect(updates).toEqual(['東京都']);
  expect(select.selectedOptions[0]).toBe(enabled);
  await view.rerender({ response: 'decline' });
  expect(select.selectedOptions[0]).toBe(enabled);

  select.value = '神奈川県';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await expect.poll(() => select.selectedOptions[0]).toBe(enabled);
  expect(updates).toEqual(['東京都', '神奈川県']);
  expect(changes.map((event) => event.isTrusted)).toEqual([true, false]);
  expect(select.validity.valid).toBe(true);
  expect([...new FormData(primary)]).toEqual([['prefecture', '東京都']]);

  const settled = afterNativeReset(primary);
  primary.reset();
  expect(select.selectedOptions[0]).toBe(defaultOption);
  await settled;
  expect(updates).toEqual(['東京都', '神奈川県', '']);
  expect(model.element().textContent).toBe('Model: 東京都');
  expect(select.selectedOptions[0]).toBe(enabled);
  expect(new FormData(primary).get('prefecture')).toBe('東京都');
});

test('Select follows the native reset when it joins the resetting form during dispatch', async () => {
  const updates: string[] = [];
  const { select, primary, alternate, model } = await renderResetForm({
    onModelUpdate: (value) => updates.push(value),
  });
  alternate.addEventListener(
    'reset',
    (event) => {
      expect(event.isTrusted).toBe(true);
      expect(select.form).toBe(primary);
      select.setAttribute('form', alternate.id);
    },
    { once: true },
  );
  const settled = afterNativeReset(alternate);
  alternate.reset();
  expect(select.form).toBe(alternate);
  expect(select.selectedOptions[0]).toBe(select.options[0]);
  await settled;
  expect(updates).toEqual(['東京都', '']);
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedOptions[0]).toBe(select.options[0]);
  expect(new FormData(alternate).has('prefecture')).toBe(false);
});

test('Select reconciles a native reset when it joins during dispatch and immediately moves back', async () => {
  const updates: string[] = [];
  const { select, primary, alternate, model } = await renderResetForm({
    onModelUpdate: (value) => updates.push(value),
  });
  const defaultOption = select.options[0];
  alternate.addEventListener(
    'reset',
    (event) => {
      expect(event.isTrusted).toBe(true);
      expect(select.form).toBe(primary);
      select.setAttribute('form', alternate.id);
      expect(select.form).toBe(alternate);
    },
    { once: true },
  );
  const settled = afterNativeReset(alternate);
  alternate.reset();
  expect(select.selectedOptions[0]).toBe(defaultOption);
  expect(defaultOption?.disabled).toBe(true);
  select.setAttribute('form', primary.id);
  expect(select.form).toBe(primary);
  await settled;
  expect(updates).toEqual(['東京都', '']);
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedOptions[0]).toBe(defaultOption);
  expect(new FormData(primary).has('prefecture')).toBe(false);
  expect(new FormData(alternate).has('prefecture')).toBe(false);
});

test.each(['during', 'after'] as const)(
  'Select does not adopt an unchanged authored fallback when joining %s a stopped reset',
  async (when) => {
    const model = shallowRef('retired');
    const updates: string[] = [];
    const view = await render({
      setup: () => () =>
        h('div', [
          h('form', { id: 'fallback-primary', 'aria-label': 'Primary form' }),
          h('form', { id: 'fallback-alternate', 'aria-label': 'Alternate form' }),
          h(
            Select<string>,
            {
              label: 'Reception',
              name: 'reception',
              form: 'fallback-primary',
              required: true,
              modelValue: model.value,
              'onUpdate:modelValue': (value: string) => {
                updates.push(value);
                model.value = value;
              },
            },
            () => [h('option', { selected: true }, 'Online'), h('option', 'Counter')],
          ),
        ]),
    });
    const select = nativeSelect(
      view.getByRole('combobox', { name: fieldName('Reception') }).element(),
    );
    const primary = select.form;
    const alternate = view.getByRole('form', { name: 'Alternate form' }).element();
    const fallback = select.options[0];
    if (!primary || !(alternate instanceof HTMLFormElement) || !fallback) {
      throw new Error('Expected both form owners and the authored fallback option');
    }
    expect(primary.id).toBe('fallback-primary');
    expect(select.selectedOptions[0]).toBe(fallback);
    expect(fallback.defaultSelected).toBe(true);
    expect([...new FormData(primary)]).toEqual([['reception', 'Online']]);

    const joinAlternate = () => select.setAttribute('form', alternate.id);
    const resetFromAlternate = (beforeDefault?: () => void) => {
      const settled = new Promise<void>((resolve) => {
        alternate.addEventListener(
          'reset',
          (event) => {
            expect(event.isTrusted).toBe(true);
            // Stop propagation without canceling the native reset.
            event.stopImmediatePropagation();
            beforeDefault?.();
            setTimeout(resolve, 0);
          },
          { capture: true, once: true },
        );
      });
      alternate.reset();
      return settled;
    };
    const moved = resetFromAlternate(when === 'during' ? joinAlternate : undefined);
    if (when === 'after') joinAlternate();
    await moved;
    expect(select.form).toBe(alternate);
    expect(select.selectedOptions[0]).toBe(fallback);
    expect(select.validity.valid).toBe(true);
    expect([...new FormData(primary)]).toEqual([]);
    expect([...new FormData(alternate)]).toEqual([['reception', 'Online']]);
    expect(model.value).toBe('retired');
    expect(updates).toEqual([]);

    // The same authored option still updates the model on a stable-owner reset.
    await resetFromAlternate();
    expect(select.selectedOptions[0]).toBe(fallback);
    expect(model.value).toBe('Online');
    expect(updates).toEqual(['Online']);
  },
);

test('Select ignores named getRootNode controls when checking a reset form root', async () => {
  const updates: string[] = [];
  const { select, primary, alternate, model } = await renderResetForm({
    onModelUpdate: (value) => updates.push(value),
  });
  for (const form of [primary, alternate]) {
    const control = document.createElement('input');
    control.name = 'getRootNode';
    form.append(control);
    expect(Reflect.get(form, control.name)).toBe(control);
  }
  const errors: ErrorEvent[] = [];
  const recordError = (event: ErrorEvent) => {
    errors.push(event);
    event.preventDefault();
  };
  window.addEventListener('error', recordError, true);
  try {
    const unrelated = afterNativeReset(alternate);
    alternate.reset();
    await unrelated;
    expect(updates).toEqual(['東京都']);
    expect(new FormData(primary).get('prefecture')).toBe('東京都');

    const settled = afterNativeReset(primary);
    primary.reset();
    expect(select.selectedOptions[0]).toBe(select.options[0]);
    await settled;
    expect(errors.map((event) => event.message)).toEqual([]);
    expect(updates).toEqual(['東京都', '']);
    expect(model.element().textContent).toBe('Model: empty');
    expect(new FormData(primary).has('prefecture')).toBe(false);
  } finally {
    window.removeEventListener('error', recordError, true);
  }
});

test.each(['leaves during dispatch', 'joins after dispatch'] as const)(
  'Select ignores a native reset when it %s',
  async (action) => {
    const updates: string[] = [];
    const { view, select, primary, alternate, model } = await renderResetForm({
      onModelUpdate: (value) => updates.push(value),
    });
    await view.rerender({ response: 'decline' });
    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(updates).toEqual(['東京都', '神奈川県']);
    await expect.poll(() => select.value).toBe('東京都');
    expect(model.element().textContent).toBe('Model: 東京都');

    // An unnotified DOM write can still differ from the model. An unrelated reset must leave it alone.
    select.value = '神奈川県';
    const form = action === 'leaves during dispatch' ? primary : alternate;
    const move = () => select.setAttribute('form', alternate.id);
    if (action === 'leaves during dispatch') form.addEventListener('reset', move, { once: true });
    const settled = afterNativeReset(form);
    form.reset();
    if (action === 'joins after dispatch') move();
    await settled;
    expect(select.form).toBe(alternate);
    expect(updates).toEqual(['東京都', '神奈川県']);
    expect(model.element().textContent).toBe('Model: 東京都');
    expect(new FormData(alternate).get('prefecture')).toBe('神奈川県');
  },
);

test('Select captures a completed native reset before an already queued owner rerender', async () => {
  const { view, select, primary, alternate, model } = await renderResetForm();
  const moved = view.rerender({ alternateOwner: true });
  expect(select.form).toBe(primary);
  const settled = afterNativeReset(primary);
  primary.reset();
  expect(select.value).toBe('');
  await moved;
  await settled;
  expect(select.form).toBe(alternate);
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedIndex).toBe(0);
  expect(new FormData(alternate).has('prefecture')).toBe(false);
});

test('Select keeps a completed native reset if the form attr is immediately reassigned', async () => {
  const { select, primary, alternate, model } = await renderResetForm();
  const settled = afterNativeReset(primary);
  primary.reset();
  select.setAttribute('form', alternate.id);
  expect(select.form).toBe(alternate);
  await settled;
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedIndex).toBe(0);
  expect(new FormData(alternate).has('prefecture')).toBe(false);
});

test('Select captures a trusted reset button default after a reset handler rerenders the field', async () => {
  const { view, field, select, primary, model } = await renderResetForm({
    resetAction: 'clear-error',
  });
  await expect.element(field).toHaveAccessibleDescription('Check your selection.');
  const settled = afterNativeReset(primary);
  await view.getByRole('button', { name: 'Reset primary' }).click();
  await settled;
  await expect.element(field).not.toHaveAttribute('aria-describedby');
  expect(model.element().textContent).toBe('Model: empty');
  expect(select.selectedIndex).toBe(0);
  expect(new FormData(primary).has('prefecture')).toBe(false);
});

test.each([
  {
    action: 'declines the update',
    props: { response: 'decline' },
    expected: '東京都',
    updates: [''],
  },
  {
    action: 'transforms the update',
    props: { response: 'replace' },
    expected: '京都府',
    updates: [''],
  },
  {
    action: 'changes the model during reset',
    props: { resetAction: 'replace-model' },
    expected: '京都府',
    updates: [],
  },
] as const)(
  'Select honors a parent that $action',
  async ({ expected, updates: expectedUpdates, props }) => {
    const updates: string[] = [];
    const { view, select, primary, model } = await renderResetForm({
      onModelUpdate: (value) => updates.push(value),
    });
    await view.rerender(props);
    updates.length = 0;
    const settled = afterNativeReset(primary);
    primary.reset();
    expect(select.selectedIndex).toBe(0);
    await settled;
    expect(updates).toEqual(expectedUpdates);
    expect(model.element().textContent).toBe(`Model: ${expected}`);
    expect(select.value).toBe(expected);
    expect(new FormData(primary).get('prefecture')).toBe(expected);
  },
);

test('Select does not overwrite an edit made after a native reset', async () => {
  const updates: string[] = [];
  const { select, primary, model } = await renderResetForm({
    onModelUpdate: (value) => updates.push(value),
  });
  const settled = afterNativeReset(primary);
  primary.reset();
  expect(select.selectedIndex).toBe(0);
  // Apply a subsequent edit in the same turn, before the reset observer has settled.
  select.value = '神奈川県';
  select.dispatchEvent(new Event('input', { bubbles: true }));
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await settled;
  expect(updates).toEqual(['東京都', '神奈川県']);
  expect(model.element().textContent).toBe('Model: 神奈川県');
  expect(new FormData(primary).get('prefecture')).toBe('神奈川県');
});

test('Select preserves a later native reset while a declined change is settling', async () => {
  const updates: string[] = [];
  const { view, select, primary, model } = await renderResetForm({
    onModelUpdate: (value) => updates.push(value),
  });
  await view.rerender({ response: 'decline' });
  select.value = '神奈川県';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  expect(updates).toEqual(['東京都', '神奈川県']);

  const settled = afterNativeReset(primary);
  primary.reset();
  expect(select.selectedOptions[0]).toBe(select.options[0]);
  expect([...new FormData(primary)]).toEqual([]);
  await settled;
  expect(updates).toEqual(['東京都', '神奈川県', '']);
  expect(model.element().textContent).toBe('Model: 東京都');
  expect(select.selectedOptions[0]).toBe(select.options[1]);
  expect([...new FormData(primary)]).toEqual([['prefecture', '東京都']]);
});

test.each([
  { binding: 'prop-only undefined', initial: undefined, reset: 'decline', edit: 'change' },
  { binding: 'prop-only undefined', initial: undefined, reset: 'decline', edit: 'silent write' },
  { binding: 'prop-only empty string', initial: '', reset: 'decline', edit: 'change' },
  { binding: 'a declining owner', initial: '', reset: 'observe', edit: 'change' },
  { binding: 'an accepting owner', initial: '', reset: 'accept', edit: 'change' },
  { binding: 'a canceled reset', initial: '', reset: 'cancel', edit: 'change' },
] as const)(
  'Select settles a native reset after an empty duplicate $edit with $binding',
  async ({ initial, reset, edit }) => {
    const model = shallowRef<string | undefined>(initial);
    const updates: string[] = [];
    const view = await render({
      setup: () => () =>
        h('form', [
          h(
            Select<string>,
            {
              label: 'Office',
              name: 'city',
              required: true,
              modelValue: model.value,
              ...(reset === 'accept' || reset === 'observe'
                ? {
                    'onUpdate:modelValue': (value: string) => {
                      updates.push(value);
                      if (reset === 'accept') model.value = value;
                    },
                  }
                : {}),
            },
            () => [
              h('option', { value: '', disabled: true }, 'Choose a city'),
              h('option', { value: '' }, 'No preference'),
              h('option', { selected: true }, 'Tokyo'),
            ],
          ),
        ]),
    });
    const select = nativeSelect(
      view.getByRole('combobox', { name: fieldName('Office') }).element(),
    );
    const form = select.form;
    if (!form) throw new Error('Expected form owner');
    const [placeholder, duplicate, defaultOption] = select.options;
    expect(defaultOption?.defaultSelected).toBe(true);
    expect(select.selectedOptions[0]).toBe(placeholder);
    expect(select.validity.valueMissing).toBe(true);
    expect([...new FormData(form)]).toEqual([]);

    if (reset === 'cancel') {
      form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    }
    select.selectedIndex = 1;
    if (edit === 'change') select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(select.selectedOptions[0]).toBe(duplicate);
    expect(select.validity.valueMissing).toBe(false);
    expect([...new FormData(form)]).toEqual([['city', '']]);
    const settled = afterNativeReset(form);
    form.reset();
    expect(select.selectedOptions[0]).toBe(reset === 'cancel' ? duplicate : defaultOption);
    await settled;

    const accepted = reset === 'accept';
    expect(updates).toEqual(accepted || reset === 'observe' ? ['', 'Tokyo'] : []);
    expect(model.value).toBe(accepted ? 'Tokyo' : initial);
    expect(select.selectedOptions[0]).toBe(accepted ? defaultOption : placeholder);
    expect(select.validity.valueMissing).toBe(!accepted);
    expect([...new FormData(form)]).toEqual(accepted ? [['city', 'Tokyo']] : []);
  },
);

test('Select restores the committed duplicate after a silent write and a declined reset', async () => {
  const updates: string[] = [];
  const { view, select, primary, model } = await renderResetForm({
    duplicateEdit: true,
    onModelUpdate: (value) => updates.push(value),
  });
  const [disabled, defaultOption, enabled] = select.options;
  expect(select.selectedOptions[0]).toBe(enabled);
  expect([...new FormData(primary)]).toEqual([['prefecture', '東京都']]);
  await view.rerender({ response: 'decline' });
  expect(select.selectedOptions[0]).toBe(enabled);

  select.selectedIndex = 0;
  expect(select.selectedOptions[0]).toBe(disabled);
  expect([...new FormData(primary)]).toEqual([]);
  expect(updates).toEqual(['東京都']);

  const settled = afterNativeReset(primary);
  primary.reset();
  expect(select.selectedOptions[0]).toBe(defaultOption);
  await settled;
  expect(updates).toEqual(['東京都', '']);
  expect(model.element().textContent).toBe('Model: 東京都');
  expect(select.selectedOptions[0]).toBe(enabled);
  expect(select.validity.valid).toBe(true);
  expect([...new FormData(primary)]).toEqual([['prefecture', '東京都']]);
});

test.each([
  { snapshot: 'string without .number', value: '1', convert: false, restoreSnapshot: false },
  { snapshot: 'bound number', value: 1, convert: false, restoreSnapshot: true },
  { snapshot: '.number alias', value: '01', convert: true, restoreSnapshot: true },
])(
  'Select restores only a typed model match after the committed option is removed ($snapshot)',
  async ({ value, convert, restoreSnapshot }) => {
    const view = await render({
      setup: () => () =>
        h('form', [
          h(
            Select<number>,
            {
              label: 'Office',
              name: 'office',
              modelValue: 1,
              modelModifiers: convert ? { number: true } : undefined,
            },
            () => [
              h('option', { value: 1 }, 'Committed'),
              h('option', { value: 1, disabled: true }, 'First remaining match'),
              h('option', { value }, 'Silent DOM selection'),
              h('option', { value: 2, selected: true }, 'Reset default'),
            ],
          ),
        ]),
    });
    const select = nativeSelect(
      view.getByRole('combobox', { name: fieldName('Office') }).element(),
    );
    const form = select.form;
    const [committed, firstMatch, snapshot, defaultOption] = select.options;
    if (!form || !committed || !firstMatch || !snapshot || !defaultOption) {
      throw new Error('Expected form owner and options');
    }
    expect(select.selectedOptions[0]).toBe(committed);
    expect([...new FormData(form)]).toEqual([['office', '1']]);

    committed.remove();
    snapshot.selected = true;
    expect(select.selectedOptions[0]).toBe(snapshot);
    expect([...new FormData(form)]).toEqual([['office', String(value)]]);

    const settled = afterNativeReset(form);
    form.reset();
    expect(select.selectedOptions[0]).toBe(defaultOption);
    await settled;
    expect([...new FormData(form)]).toEqual(restoreSnapshot ? [['office', String(value)]] : []);
    expect(select.selectedOptions[0]).toBe(restoreSnapshot ? snapshot : firstMatch);
  },
);

test('Select preserves an accepted .number alias when reset follows the edit in the same turn', async () => {
  const view = await render(SelectForm, {
    props: { numericAliases: true, declineStartYearValue: 2025 },
  });
  const select = nativeSelect(view.getByRole('combobox', { name: 'Start year' }).element());
  const form = select.form;
  if (!form) throw new Error('Expected form owner');
  const canonical = select.options[1];
  const alias = select.options[2];
  const defaultOption = select.options[3];
  if (!defaultOption) throw new Error('Expected a native reset default');
  defaultOption.defaultSelected = true;
  expect(canonical?.value).toBe('1');
  expect(canonical?.disabled).toBe(true);
  expect(alias?.value).toBe('01');

  select.value = '01';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  expect(select.selectedOptions[0]).toBe(alias);
  const settled = afterNativeReset(form);
  form.reset();
  expect(select.selectedOptions[0]).toBe(defaultOption);
  await settled;

  await expect
    .element(view.getByRole('status', { name: 'Start year model' }))
    .toHaveTextContent('Model: 1 (number)');
  expect(select.selectedOptions[0]).toBe(alias);
  const year = nativeSelect(view.getByRole('combobox', { name: 'Year' }).element());
  expect(year.selectedOptions[0]).toBe(year.options[1]);
  expect([...new FormData(form)]).toEqual([
    ['year', '2024'],
    ['startYear', '01'],
  ]);
});

test('Select reset preserves bound numbers and the native submission string of a .number default', async () => {
  const view = await render(SelectForm, { props: { resetDefaults: true } });
  const year = view.getByRole('combobox', { name: 'Year' });
  const startYear = view.getByRole('combobox', { name: 'Start year' });
  const typed = nativeSelect(year.element());
  const converted = nativeSelect(startYear.element());
  const form = typed.form;
  if (!form) throw new Error('Expected native form');
  typed.focus();
  await userEvent.keyboard('{ArrowDown}');
  converted.focus();
  await userEvent.keyboard('{End}');
  expect(converted.value).toBe('2025');
  const defaultOption = converted.options[1];
  const settled = afterNativeReset(form);
  form.reset();
  expect(typed.selectedOptions[0]?.defaultSelected).toBe(true);
  expect(typed.value).toBe('2025');
  expect(converted.selectedOptions[0]).toBe(defaultOption);
  expect(converted.selectedOptions[0]?.defaultSelected).toBe(true);
  expect(converted.value).toBe('01');
  await settled;
  expect(view.getByRole('status', { name: 'Year model' }).element().textContent?.trim()).toBe(
    'Model: 2025 (number)',
  );
  expect(view.getByRole('status', { name: 'Start year model' }).element().textContent?.trim()).toBe(
    'Model: 1 (number)',
  );
  expect(converted.selectedOptions[0]).toBe(defaultOption);
  expect([...new FormData(form)]).toEqual([
    ['year', '2025'],
    ['startYear', '01'],
  ]);
});

test('Unbound Select leaves slotted selected options alone if there is no matching default', async () => {
  const view = await render(Select, {
    props: { label: 'Reception', defaultValue: 'Unknown' },
    slots: {
      default: () => [h('option', 'Online'), h('option', { selected: true }, 'Counter')],
    },
  });
  await expect
    .element(view.getByRole('combobox', { name: fieldName('Reception') }))
    .toHaveValue('Counter');
});

test('Listener-only Select preserves the native default, submission, edits and reset', async () => {
  const updates: string[] = [];
  const changes: (EventTarget | null)[] = [];
  const form = document.createElement('form');
  form.id = 'unbound-select-form';
  document.body.append(form);
  try {
    const view = await render<typeof Select<string>>(Select, {
      props: {
        label: 'Reception',
        defaultValue: 'Counter',
        'onUpdate:modelValue': (value: string) => updates.push(value),
      },
      attrs: {
        form: form.id,
        name: 'reception',
        onChange: (event: Event) => changes.push(event.currentTarget),
      },
      slots: { default: options },
    });
    const field = view.getByRole('combobox', { name: fieldName('Reception') });
    const select = nativeSelect(field.element());
    expect(select.form).toBe(form);
    await expect.element(field).toHaveValue('Counter');
    expect(select.selectedOptions[0]?.defaultSelected).toBe(true);
    expect(new FormData(form).get('reception')).toBe('Counter');
    expect(updates).toEqual([]);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    await view.rerender({ supportText: 'Choose a method.' });
    expect(field.element()).toBe(select);
    await expect.element(field).toHaveFocus();
    await expect.element(field).toHaveValue('Online');
    expect(new FormData(form).get('reception')).toBe('Online');
    expect(updates).toEqual(['Online']);
    expect(changes).toEqual([select]);
    form.reset();
    await expect.element(field).toHaveValue('Counter');
    expect(new FormData(form).get('reception')).toBe('Counter');
    expect(updates).toEqual(['Online']);
  } finally {
    form.remove();
  }
});

test('Select example connects native validation, keyboard submission, disabled state and reset', async () => {
  const view = await render(Example);
  const field = view.getByRole('combobox', { name: fieldName('都道府県') });
  const reception = view.getByRole('combobox', { name: fieldName('受付方法') });
  const disabled = view.getByRole('combobox', { name: fieldName('相談方法') });
  const select = nativeSelect(field.element());
  const form = select.form;
  const prompt = select.options[0];
  if (!form || !prompt) throw new Error('Expected example form and prompt');
  const submit = view.getByRole('button', { name: '送信' });
  expect(prompt.disabled).toBe(false);
  expect(select.selectedOptions[0]).toBe(prompt);
  await expect.element(field).toHaveAccessibleDescription('お住まいの地域を選んでください。');
  expect(select.querySelector('optgroup[label="近畿"] option:disabled')?.textContent).toBe(
    '大阪府',
  );
  await expect.element(reception).toHaveStyle({ height: '48px' });
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveValue('窓口');
  expect(new FormData(form).has('consultation')).toBe(false);

  await userEvent.tab();
  await expect.element(field).toHaveFocus();
  await expect.element(field).toHaveStyle({ outlineWidth: '4px' });
  form.requestSubmit();
  expect(select.validity.valueMissing).toBe(true);
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(field)
    .toHaveAccessibleDescription('都道府県を選択してください。 お住まいの地域を選んでください。');
  await expect.element(view.getByRole('status')).not.toBeInTheDocument();

  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('東京都');
  await expect.element(field).not.toHaveAttribute('aria-invalid');

  await userEvent.keyboard('{ArrowUp}');
  await expect.element(field).toHaveValue('');
  expect(select.selectedOptions[0]).toBe(prompt);
  expect(select.validity.valueMissing).toBe(true);
  expect(new FormData(form).get('prefecture')).toBe('');
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');

  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('東京都');
  await userEvent.tab();
  await expect.element(reception).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await userEvent.tab();
  await expect.element(submit).toHaveFocus();
  await submit.click();
  await expect
    .element(view.getByRole('status'))
    .toHaveTextContent('送信内容：東京都（オンライン）');
  const data = new FormData(form);
  expect([...data]).toEqual([
    ['prefecture', '東京都'],
    ['reception', 'オンライン'],
  ]);

  await view.getByRole('button', { name: '初期値に戻す' }).click();
  await expect.element(field).toHaveValue('');
  await expect.element(field).not.toHaveAttribute('aria-invalid');
  await expect.element(reception).toHaveValue('窓口');
  await expect.element(view.getByRole('status')).not.toBeInTheDocument();
});
