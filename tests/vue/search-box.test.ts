import { expect, test } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { createApp, defineComponent, h, nextTick, shallowRef } from 'vue';
import { render } from 'vitest-browser-vue';
import { SearchBox } from '@dads-ui/vue/search-box';
import Example from '../../apps/docs/src/examples/vue/search-box.vue';
import SearchBoxFormOwners from './SearchBoxFormOwners.vue';
import SearchBoxScopeOptions from './SearchBoxScopeOptions.vue';
import { createSearchBoxScopeApp, type SearchBoxSSRScope } from './search-box.ssr';
import { fieldName } from './field-name';

declare module 'vitest/browser' {
  interface BrowserCommands {
    renderSearchBox(
      modelValue: string | null,
      defaultValue: string | null,
      scope?: SearchBoxSSRScope,
    ): Promise<string>;
  }
}

function nativeForm(element: Element) {
  if (!(element instanceof HTMLFormElement)) throw new Error('Expected a native form');
  return element;
}

function nativeSelect(element: EventTarget | null) {
  if (!(element instanceof HTMLSelectElement)) throw new Error('Expected a native select');
  return element;
}

function editQuery(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

function afterNativeReset(form: HTMLFormElement) {
  return new Promise<void>((resolve) => {
    form.addEventListener('reset', () => setTimeout(resolve, 0), { once: true });
  });
}

async function renderFormOwners(props?: InstanceType<typeof SearchBoxFormOwners>['$props']) {
  const view = await render(SearchBoxFormOwners, props ? { props } : {});
  const input = view.getByRole('searchbox', { name: fieldName('Search') }).element();
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  const internal = nativeForm(view.getByRole('search').element());
  const external = nativeForm(view.getByRole('form', { name: 'External query' }).element());
  const scopeOwner = nativeForm(view.getByRole('form', { name: 'External scope' }).element());
  const model = view.getByLabelText('Query model').element();
  return { view, input, internal, external, scopeOwner, model };
}

test('SearchBox synchronizes the external owner after native reassociation, not the internal form', async () => {
  const updates: string[] = [];
  const { input, internal, external, model } = await renderFormOwners({
    onModelUpdate: (value) => updates.push(value),
  });
  editQuery(input, 'external');
  await nextTick();
  expect(model.textContent).toBe('external');
  input.setAttribute('form', external.id);
  expect(input.form).toBe(external);
  expect([...new FormData(internal)]).toEqual([['category', 'all']]);
  expect(new FormData(external).get('term')).toBe('external');

  const unrelated = afterNativeReset(internal);
  internal.reset();
  await unrelated;
  expect(input.value).toBe('external');
  expect(model.textContent).toBe('external');
  expect(updates).toEqual(['external']);

  const settled = afterNativeReset(external);
  external.reset();
  expect(input.value).toBe('');
  expect(new FormData(external).get('term')).toBe('');
  await settled;

  expect({
    dom: input.value,
    model: model.textContent,
    submitted: new FormData(external).get('term'),
  }).toEqual({ dom: '', model: '', submitted: '' });
  expect(updates).toEqual(['external', '']);
});

test('SearchBox keeps query and scope with their reactive native owners and follows a replaced owner', async () => {
  const { view, input, internal, external, scopeOwner, model } = await renderFormOwners({
    externalQuery: true,
    externalScope: true,
  });
  const scope = view.getByRole('combobox', { name: 'Scope' });
  const select = scope.element();
  if (!(select instanceof HTMLSelectElement)) throw new Error('Expected a native select');
  editQuery(input, 'guide');
  await scope.selectOptions('guides');
  expect(input.form).toBe(external);
  expect(select.form).toBe(scopeOwner);
  expect([...new FormData(internal)]).toEqual([]);
  expect(new FormData(external).get('term')).toBe('guide');
  expect([...new FormData(scopeOwner)]).toEqual([['category', 'guides']]);

  const scopeReset = afterNativeReset(scopeOwner);
  scopeOwner.reset();
  await scopeReset;
  expect([...new FormData(scopeOwner)]).toEqual([['category', 'all']]);
  expect(input.value).toBe('guide');
  expect(model.textContent).toBe('guide');

  const replacement = document.createElement('form');
  replacement.id = external.id;
  external.replaceWith(replacement);
  try {
    expect(input.form).toBe(replacement);
    expect(new FormData(replacement).get('term')).toBe('guide');
    const settled = afterNativeReset(replacement);
    replacement.reset();
    await settled;
    expect(new FormData(replacement).get('term')).toBe('');
    expect(model.textContent).toBe('');
  } finally {
    replacement.replaceWith(external);
  }

  await view.rerender({ externalQuery: false, externalScope: false });
  expect(input.form).toBe(internal);
  expect(select.form).toBe(internal);
  expect([...new FormData(internal)]).toEqual([
    ['category', 'all'],
    ['term', ''],
  ]);
  expect(new FormData(external).has('term')).toBe(false);
  expect(new FormData(scopeOwner).has('category')).toBe(false);
  expect(view.getByRole('searchbox').element()).toBe(input);
  expect(scope.element()).toBe(select);
});

test.each(['decline-reset', 'transform-reset'] as const)(
  'SearchBox honors a controlled owner that chooses to %s',
  async (response) => {
    const updates: string[] = [];
    const { input, external, model } = await renderFormOwners({
      externalQuery: true,
      response,
      onModelUpdate: (value) => updates.push(value),
    });
    editQuery(input, 'before reset');
    await nextTick();
    const settled = afterNativeReset(external);
    external.reset();
    expect(input.value).toBe('');
    await settled;
    const expected = response === 'decline-reset' ? 'before reset' : 'Transformed';
    expect(updates).toEqual(['before reset', '']);
    expect(input.value).toBe(expected);
    expect(model.textContent).toBe(expected);
    expect(new FormData(external).get('term')).toBe(expected);
  },
);

test('SearchBox preserves a flushed owner write that returns to the preceding edit', async () => {
  const model = shallowRef('');
  const updates: string[] = [];
  const parent = defineComponent(
    () => () =>
      h(SearchBox, {
        label: 'Search',
        modelValue: model.value,
        'onUpdate:modelValue'(value: string) {
          updates.push(value);
          model.value = value;
        },
      }),
  );
  const view = await render(parent);
  const input = view.getByRole('searchbox').element();
  if (!(input instanceof HTMLInputElement) || !input.form)
    throw new Error('Expected a search form');
  const form = input.form;
  const settled = afterNativeReset(form);
  editQuery(input, 'B');
  form.reset();
  await nextTick();
  model.value = 'C';
  await nextTick();
  expect(input.value).toBe('C');
  model.value = 'B';
  await nextTick();
  await settled;
  expect([model.value, input.value, new FormData(form).get('q')]).toEqual(['B', 'B', 'B']);
  expect(updates).toEqual(['B']);
});

test.each([false, true])(
  'SearchBox resets and keeps its unbound default with an update listener: %s',
  async (observed) => {
    const updates: string[] = [];
    const props: InstanceType<typeof SearchBox>['$props'] = {
      label: 'Search',
      defaultValue: 'default',
      ...(observed ? { 'onUpdate:modelValue': (value) => updates.push(value) } : {}),
    };
    const view = await render(SearchBox, { props });
    const field = view.getByRole('searchbox');
    const input = field.element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
    expect(input.value).toBe('default');

    const settled = afterNativeReset(form);
    editQuery(input, 'changed');
    form.reset();
    await settled;
    expect(input.value).toBe('default');
    expect(new FormData(form).get('q')).toBe('default');
    expect(updates).toEqual(observed ? ['changed', 'default'] : []);
    await view.rerender({ supportText: 'Query help' });
    expect(input.value).toBe('default');
    expect(field.element()).toBe(input);
  },
);

test('SearchBox preserves a later silent write equal to the native reset text with .trim', async () => {
  const updates: string[] = [];
  const view = await render(SearchBox, {
    props: {
      label: 'Search',
      defaultValue: ' Seed ',
      modelModifiers: { trim: true },
      'onUpdate:modelValue': (value: string) => updates.push(value),
    },
  });
  const field = view.getByRole('searchbox');
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.fill('Local');

  const settled = afterNativeReset(form);
  form.reset();
  await nextTick();
  expect(input.value).toBe(' Seed ');
  input.value = ' Seed ';
  await settled;

  expect(updates).toEqual(['Local', 'Seed']);
  expect([input.defaultValue, input.value, new FormData(form).get('q')]).toEqual([
    ' Seed ',
    ' Seed ',
    ' Seed ',
  ]);
});

test('SearchBox labels a native search field and submits the same named value by Enter and by button', async () => {
  const submissions: FormData[] = [];
  const view = await render(SearchBox, {
    props: {
      label: 'Search',
      supportText: 'Enter a document title.',
      errorText: 'Try a more specific title.',
      size: 'sm',
      query: {
        id: 'term',
        name: 'term',
        placeholder: 'Document title',
        autocomplete: 'off',
        required: true,
        'aria-describedby': 'context',
      },
      submitLabel: 'Find',
      class: ['mb-6'],
    },
    attrs: {
      id: 'search-form',
      'aria-label': 'Document search',
      onSubmit(event: SubmitEvent) {
        event.preventDefault();
        if (event.currentTarget instanceof HTMLFormElement)
          submissions.push(new FormData(event.currentTarget));
      },
    },
    slots: { label: () => h('strong', 'Document query') },
  });
  const form = view.getByRole('search', { name: 'Document search' });
  const query = form.getByRole('searchbox', { name: fieldName('Document query') });
  const submit = form.getByRole('button', { name: 'Find' });
  const input = query.element();
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  expect(input.form).toBe(form.element());
  expect(input.labels?.[0]?.htmlFor).toBe('term');
  await expect.element(form).toHaveAttribute('id', 'search-form');
  await expect.element(form).toHaveClass('mb-6');
  await expect.element(query).toHaveAttribute('autocomplete', 'off');
  await expect.element(query).toBeRequired();
  await expect.element(query).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(query)
    .toHaveAttribute('aria-describedby', 'term-error term-support context');
  await expect.element(query).toHaveStyle({ height: '36px', paddingLeft: '48px' });
  expect(form.element().querySelector('select, details, form')).toBeNull();

  await view.getByText('Document query', { exact: true }).click();
  await expect.element(query).toHaveFocus();
  await userEvent.keyboard('Guide');
  await userEvent.keyboard('{Enter}');
  await submit.click();
  expect(submissions.map((data) => [...data])).toEqual([[['term', 'Guide']], [['term', 'Guide']]]);
  await expect.element(query).toHaveValue('Guide');
  await expect.element(query).toHaveAccessibleName('Document query ※必須');
});

test.each([
  { response: 'refuse', expected: '', valid: false },
  { response: 'accept', expected: 'guide', valid: true },
  { response: 'transform', expected: 'GUIDE', valid: true },
] as const)(
  'SearchBox reflects an owner that chooses to $response an ordinary edit in native form state',
  async ({ response, expected, valid }) => {
    const model = shallowRef('');
    const updates: string[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h(SearchBox, {
            label: 'Search',
            modelValue: model.value,
            query: { required: true },
            'onUpdate:modelValue'(value: string) {
              updates.push(value);
              if (response === 'accept') model.value = value;
              if (response === 'transform') model.value = value.toUpperCase();
            },
          }),
      ),
    );
    const field = view.getByRole('searchbox', { name: fieldName('Search') });
    const input = field.element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');

    await field.fill('guide');

    await expect
      .poll(() => ({
        model: model.value,
        value: input.value,
        submitted: new FormData(form).get('q'),
        valueMissing: input.validity.valueMissing,
        valid: form.checkValidity(),
      }))
      .toEqual({
        model: expected,
        value: expected,
        submitted: expected,
        valueMissing: !valid,
        valid,
      });
    expect(updates).toEqual(['guide']);
    expect(field.element()).toBe(input);
    await expect.element(field).toHaveFocus();
  },
);

test.each([false, true])(
  'SearchBox retains an ordinary unbound edit with an update listener: %s',
  async (observed) => {
    const updates: string[] = [];
    const props: InstanceType<typeof SearchBox>['$props'] = {
      label: 'Search',
      defaultValue: 'default',
      query: { required: true },
      ...(observed ? { 'onUpdate:modelValue': (value: string) => updates.push(value) } : {}),
    };
    const view = await render(SearchBox, { props });
    const field = view.getByRole('searchbox', { name: fieldName('Search') });
    const input = field.element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');

    await field.fill('');
    await view.rerender({ supportText: 'Query help' });

    expect(updates).toEqual(observed ? [''] : []);
    expect(input.value).toBe('');
    expect(input.defaultValue).toBe('default');
    expect(new FormData(form).get('q')).toBe('');
    expect(input.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);
    expect(field.element()).toBe(input);
    await expect.element(field).toHaveFocus();
  },
);

test('SearchBox keeps an unbound edit when its update observer clears an error', async () => {
  const error = shallowRef<string | undefined>('Try another query.');
  const updates: string[] = [];
  const submissions: FormData[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(SearchBox, {
          label: 'Search',
          errorText: error.value,
          'onUpdate:modelValue': (value) => {
            updates.push(value);
            error.value = undefined;
          },
          onSubmit(event: SubmitEvent) {
            event.preventDefault();
            if (event.currentTarget instanceof HTMLFormElement)
              submissions.push(new FormData(event.currentTarget));
          },
        }),
    ),
  );
  const query = view.getByRole('searchbox', { name: fieldName('Search') });
  await expect.element(query).toHaveAttribute('aria-invalid', 'true');
  await query.click();
  await userEvent.keyboard('G');
  await expect.element(query).not.toHaveAttribute('aria-invalid');
  await expect.element(query).toHaveValue('G');
  await expect.element(query).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(updates).toEqual(['G']);
  expect(submissions.map((data) => data.get('q'))).toEqual(['G']);
});

test('SearchBox scope skips disabled options only when falling back from an unmatched value', async () => {
  const value = shallowRef('missing');
  const view = await render(
    defineComponent(
      () => () =>
        h(
          SearchBox,
          { label: 'Search', scope: { label: 'Scope', name: 'scope', value: value.value } },
          {
            scope: () => [
              h('optgroup', { label: 'Disabled', disabled: true }, [
                h('option', { value: 'guide' }, 'Guide'),
              ]),
              h('option', { value: 'draft', disabled: true }, 'Draft'),
              h('option', { value: 'all' }, 'All'),
            ],
          },
        ),
    ),
  );
  const select = nativeSelect(view.getByRole('combobox', { name: 'Scope' }).element());
  const form = nativeForm(view.getByRole('search').element());
  const selection = () => [select.value, new FormData(form).get('scope')];
  expect(selection()).toEqual(['all', 'all']);
  for (const disabled of ['guide', 'draft']) {
    value.value = disabled;
    await nextTick();
    expect(selection()).toEqual([disabled, null]);
    value.value = 'missing';
    await nextTick();
    expect(selection()).toEqual(['all', 'all']);
  }
});

test.each<SearchBoxSSRScope>([
  { selection: 'value', useInitialValue: true },
  { selection: 'defaultValue', useInitialValue: true },
  { selection: 'value', useInitialValue: false },
  { selection: 'defaultValue', useInitialValue: false },
])('SearchBox scope hydrates $selection with SSR option opt-in $useInitialValue', async (scope) => {
  const app = createSearchBoxScopeApp(scope);
  const container = document.createElement('div');
  container.innerHTML = await commands.renderSearchBox(null, null, scope);
  document.body.append(container);
  try {
    const select = nativeSelect(container.querySelector('select'));
    const form = select.form;
    if (!form) throw new Error('Expected a server-rendered form');
    expect(select.hasAttribute('value')).toBe(false);
    expect(select.hasAttribute('defaultvalue')).toBe(false);
    const serverValue = scope.useInitialValue ? 'guide' : 'all';
    expect([select.value, new FormData(form).get('scope')]).toEqual([serverValue, serverValue]);
    expect(select.querySelector<HTMLOptionElement>('option[selected]')?.value).toBe(
      scope.useInitialValue ? 'guide' : undefined,
    );

    app.mount(container);
    await nextTick();
    expect(container.querySelector('select')).toBe(select);
    expect(select.form).toBe(form);
    expect([select.value, new FormData(form).get('scope')]).toEqual(['guide', 'guide']);
  } finally {
    app.unmount();
    container.remove();
  }
});

test.each(['mount', 'hydrate'] as const)(
  'SearchBox scope keeps a native edit when its inactive initial option is recreated after %s',
  async (mode) => {
    const scope = { selection: 'defaultValue', useInitialValue: true } satisfies SearchBoxSSRScope;
    const choices = shallowRef(['all', 'guide', 'form']);
    const app =
      mode === 'hydrate'
        ? createSearchBoxScopeApp(scope, { choices })
        : createApp(() =>
            h(SearchBoxScopeOptions, { ...scope, choices: choices.value, scopeValue: 'guide' }),
          );
    const container = document.createElement('div');
    if (mode === 'hydrate') container.innerHTML = await commands.renderSearchBox(null, null, scope);
    document.body.append(container);
    try {
      app.mount(container);
      const select = nativeSelect(container.querySelector('select'));
      const form = select.form;
      const initial = select.querySelector('option[value="guide"]');
      if (!form || !(initial instanceof HTMLOptionElement))
        throw new Error('Expected a native search form with the initial scope option');
      const scopeField = page.getByRole('combobox', { name: 'Scope' });
      const selection = () => [select.value, new FormData(form).get('scope')];
      expect(selection()).toEqual(['guide', 'guide']);
      expect(initial.defaultSelected).toBe(true);

      await scopeField.selectOptions('form');
      choices.value = ['all', 'guide', 'form', 'other'];
      await nextTick();
      expect(selection()).toEqual(['form', 'form']);
      expect(initial.defaultSelected).toBe(true);
      form.reset();
      expect(selection()).toEqual(['guide', 'guide']);
      await scopeField.selectOptions('form');

      choices.value = ['all', 'form', 'other'];
      await nextTick();
      expect(initial.isConnected).toBe(false);
      expect(selection()).toEqual(['form', 'form']);
      choices.value = ['all', 'form', 'other', 'guide'];
      await nextTick();
      const replacement = select.options[3];
      expect(replacement?.value).toBe('guide');
      expect(replacement).not.toBe(initial);
      expect(selection()).toEqual(['form', 'form']);
      expect(replacement?.defaultSelected).toBe(false);
      form.reset();
      expect(selection()).toEqual(['all', 'all']);
    } finally {
      app.unmount();
      container.remove();
    }
  },
);

test('SearchBox keyword shortcuts search without submitting or replacing the draft', async () => {
  await page.viewport(320, 750);
  try {
    const view = await render(Example);
    const form = view.getByRole('search', { name: '資料検索' });
    const query = form.getByRole('searchbox', { name: '資料を検索' });
    const scope = form.getByRole('combobox', { name: '検索対象' });
    await query.fill('申請');
    await scope.selectOptions('form');

    const shortcuts = form.getByRole('list', { name: 'よくある検索' });
    const forms = shortcuts.getByRole('button', { name: '申請書' });
    const guides = shortcuts.getByRole('button', { name: '手引き' });
    const resultTexts = () =>
      view
        .getByRole('region', { name: '検索結果' })
        .getByRole('listitem')
        .elements()
        .map((item) => item.textContent);
    form.getByRole('button', { name: '検索', exact: true }).element().focus();
    await userEvent.tab();
    await expect.element(forms).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(resultTexts).toEqual(['申請書様式', '旧申請書様式']);
    await userEvent.tab();
    await expect.element(guides).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect.poll(resultTexts).toEqual(['申請の手引き']);
    await expect.element(guides).toHaveFocus();
    await expect.element(query).toHaveValue('申請');
    await expect.element(scope).toHaveValue('form');

    query.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(resultTexts).toEqual(['申請書様式', '旧申請書様式']);
  } finally {
    await page.viewport(1280, 900);
  }
});

test('the SearchBox example reports an empty query and submits scoped and detailed filters from one form', async () => {
  const view = await render(
    defineComponent(() => () => h('div', { style: { width: '280px' } }, [h(Example)])),
  );
  const form = view.getByRole('search', { name: '資料検索' });
  const query = form.getByRole('searchbox', { name: '資料を検索' });
  const scope = form.getByRole('combobox', { name: '検索対象' });
  const submit = form.getByRole('button', { name: '検索', exact: true });
  const results = view.getByRole('region', { name: '検索結果' });
  const details = form.element().querySelector('details');
  const summary = details?.querySelector('summary');
  const select = scope.element();
  if (!details || !summary || !(select instanceof HTMLSelectElement))
    throw new Error('Expected native select and disclosure');
  expect(form.element().querySelector('form')).toBeNull();
  expect(details.firstElementChild).toBe(summary);
  expect(select.form).toBe(form.element());
  expect(select.nextElementSibling?.getAttribute('aria-hidden')).toBe('true');
  await expect.element(query).toHaveAccessibleDescription('資料名の一部を入力してください。');
  await expect.element(select).toHaveValue('');
  await expect.element(select).toHaveStyle({ width: '116px' });
  await expect.element(submit).toBeVisible();
  await expect.element(form.getByRole('checkbox')).not.toBeInTheDocument();

  await query.click();
  await userEvent.keyboard('{Enter}');
  await expect.element(query).toHaveFocus();
  await expect.element(query).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(query)
    .toHaveAccessibleDescription('検索語を入力してください。 資料名の一部を入力してください。');
  await expect.element(view.getByRole('status')).toHaveTextContent('検索語を入力してください。');
  await query.fill('申請');
  await expect.element(query).not.toHaveAttribute('aria-invalid');
  await scope.selectOptions('form');
  // Move from the query into the first disclosure control and open it with the keyboard.
  await query.click();
  await userEvent.tab();
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard('{Space}');
  expect(details.open).toBe(true);
  const current = form.getByRole('checkbox', { name: '現行の資料のみ' });
  await expect.element(current).toBeVisible();
  await expect.element(submit).toBeVisible();
  expect(form.element().scrollWidth).toBe(form.element().clientWidth);

  await userEvent.tab({ shift: true });
  await expect.element(query).toHaveFocus();
  await userEvent.keyboard('{End}x{Backspace}');
  await expect.element(query).toHaveValue('申請');
  await expect.element(query).toHaveFocus();
  await expect.element(results).not.toBeInTheDocument();
  await userEvent.keyboard('{Enter}');
  await expect.element(results.getByRole('heading', { name: '検索結果：2件' })).toBeVisible();
  expect(
    results
      .getByRole('listitem')
      .elements()
      .map((item) => item.textContent),
  ).toEqual(['申請書様式', '旧申請書様式']);

  await current.click();
  await expect.element(current).toBeChecked();
  await submit.click();
  await expect.element(results.getByRole('heading', { name: '検索結果：1件' })).toBeVisible();
  await expect.element(results.getByRole('listitem')).toHaveTextContent('申請書様式');
  await form.getByRole('button', { name: '検索条件をクリア' }).click();
  await expect.element(query).toHaveValue('');
  await expect.element(current).not.toBeChecked();
  await expect.element(scope).toHaveValue('');
  await expect.element(results).not.toBeInTheDocument();
  expect(details.open).toBe(true);
});

test('SearchBox takes the DADS size prop', async () => {
  const height = async (props: Record<string, unknown>) => {
    const view = await render(SearchBox, { props: { label: 'Search', ...props } });
    const field = view.getByRole('searchbox', { name: 'Search' }).element();
    const root = field.closest('[data-size]');
    const result = [root?.getAttribute('data-size'), field.getBoundingClientRect().height];
    await view.unmount();
    return result;
  };
  expect(await height({})).toEqual(['lg', 56]);
  expect(await height({ size: 'sm' })).toEqual(['sm', 36]);
  expect(await height({ size: 'md' })).toEqual(['md', 48]);
});
