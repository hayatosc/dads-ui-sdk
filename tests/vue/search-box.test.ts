import { expect, test } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { createApp, createSSRApp, defineComponent, h, nextTick, shallowRef } from 'vue';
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

test.each([
  { owner: 'unbound', modelValue: null, defaultValue: null },
  { owner: 'unbound', modelValue: null, defaultValue: 'Seed' },
  { owner: 'controlled', modelValue: 'Owner', defaultValue: null },
  { owner: 'controlled', modelValue: 'Owner', defaultValue: 'Seed' },
])(
  'SearchBox restores a $owner search query on hydration with default $defaultValue',
  async ({ modelValue, defaultValue }) => {
    const updates: string[] = [];
    const model = shallowRef(modelValue);
    const app = createSSRApp({
      render: () =>
        h(SearchBox, {
          label: 'Search',
          ...(model.value === null ? {} : { modelValue: model.value }),
          ...(defaultValue === null ? {} : { defaultValue }),
          'onUpdate:modelValue'(value: string) {
            updates.push(value);
            if (model.value !== null) model.value = value;
          },
        }),
    });
    const container = document.createElement('div');
    container.innerHTML = await commands.renderSearchBox(modelValue, defaultValue);
    document.body.append(container);
    let mounted = false;
    try {
      const input = container.querySelector<HTMLInputElement>('input[type="search"]');
      const form = input?.form;
      if (!input || !form) throw new Error('Expected a server-rendered search input and form');
      const serverValue = input.getAttribute('value');
      const expectedQuery = modelValue ?? defaultValue ?? '';
      expect(input.value).toBe(expectedQuery);
      const inputEvents: boolean[] = [];
      input.addEventListener('input', (event) => inputEvents.push(event.isTrusted));
      input.focus();
      input.select();
      await userEvent.keyboard('edited');
      expect(input.value).toBe('edited');
      expect(new FormData(form).get('q')).toBe('edited');
      expect(inputEvents).toEqual([true, true, true, true, true, true]);

      app.mount(container);
      mounted = true;
      await nextTick();
      expect(container.querySelector('input[type="search"]')).toBe(input);
      expect(input.form).toBe(form);
      expect(document.activeElement).toBe(input);
      expect(updates).toEqual([]);
      expect(model.value).toBe(modelValue);
      expect(input.value).toBe(expectedQuery);
      expect(new FormData(form).get('q')).toBe(expectedQuery);
      expect(inputEvents).toHaveLength(6);
      expect(serverValue).toBe(expectedQuery);
      expect(input.getAttribute('value')).toBe(defaultValue);
      expect(input.defaultValue).toBe(defaultValue ?? '');

      const settled = afterNativeReset(form);
      form.reset();
      expect(new FormData(form).get('q')).toBe(defaultValue ?? '');
      await settled;
      expect(updates).toEqual(modelValue === null ? [] : [defaultValue ?? '']);
      expect(new FormData(form).get('q')).toBe(defaultValue ?? '');
    } finally {
      if (mounted) app.unmount();
      container.remove();
    }
  },
);

test.each([
  { fallback: 'Next', key: '{Backspace}', local: '' },
  { fallback: null, key: 'L', local: 'L' },
])(
  'SearchBox follows an unbound fallback of $fallback after discarding a pre-hydration edit',
  async ({ fallback, key, local }) => {
    const defaultValue = shallowRef<string | null>('Seed');
    const updates: string[] = [];
    const app = createSSRApp({
      render: () =>
        h(SearchBox, {
          label: 'Search',
          ...(defaultValue.value === null ? {} : { defaultValue: defaultValue.value }),
          'onUpdate:modelValue': (value: string) => updates.push(value),
        }),
    });
    const container = document.createElement('div');
    container.innerHTML = await commands.renderSearchBox(null, 'Seed');
    document.body.append(container);
    let mounted = false;
    try {
      const input = container.querySelector<HTMLInputElement>('input[type="search"]');
      const form = input?.form;
      if (!input || !form) throw new Error('Expected a server-rendered search input and form');
      const inputEvents: boolean[] = [];
      input.addEventListener('input', (event) => inputEvents.push(event.isTrusted));
      expect(input.getAttribute('value')).toBe('Seed');
      input.focus();
      input.select();
      await userEvent.keyboard('edited');
      expect(new FormData(form).get('q')).toBe('edited');
      expect(inputEvents).toEqual([true, true, true, true, true, true]);

      app.mount(container);
      mounted = true;
      await nextTick();
      expect(container.querySelector('input[type="search"]')).toBe(input);
      expect(document.activeElement).toBe(input);
      expect(input.value).toBe('Seed');
      expect(updates).toEqual([]);

      defaultValue.value = fallback;
      await nextTick();
      expect(input.getAttribute('value')).toBe(fallback);
      expect(input.defaultValue).toBe(fallback ?? '');
      expect([input.value, new FormData(form).get('q')]).toEqual([fallback ?? '', fallback ?? '']);
      expect(updates).toEqual([]);
      expect(inputEvents).toHaveLength(6);

      const initialReset = afterNativeReset(form);
      form.reset();
      expect(new FormData(form).get('q')).toBe(fallback ?? '');
      await initialReset;
      expect(updates).toEqual([]);

      input.select();
      await userEvent.keyboard(key);
      expect(inputEvents).toEqual([true, true, true, true, true, true, true]);
      expect(updates).toEqual([local]);
      defaultValue.value = 'Later';
      await nextTick();
      expect(input.defaultValue).toBe('Later');
      expect([input.value, new FormData(form).get('q')]).toEqual([local, local]);
      expect(updates).toEqual([local]);

      const localReset = afterNativeReset(form);
      form.reset();
      expect(new FormData(form).get('q')).toBe('Later');
      await localReset;
      expect([input.value, new FormData(form).get('q')]).toEqual(['Later', 'Later']);
      expect(updates).toEqual([local, 'Later']);
      expect(inputEvents).toHaveLength(7);
      expect(document.activeElement).toBe(input);
    } finally {
      if (mounted) app.unmount();
      container.remove();
    }
  },
);

test.each([{ defaultValue: null }, { defaultValue: 'Seed' }])(
  'SearchBox restores the exact controlled .trim query during focused hydration with default $defaultValue',
  async ({ defaultValue }) => {
    const updates: string[] = [];
    const model = shallowRef('Owner');
    const app = createSSRApp({
      render: () =>
        h(SearchBox, {
          label: 'Search',
          modelValue: model.value,
          modelModifiers: { trim: true },
          ...(defaultValue === null ? {} : { defaultValue }),
          'onUpdate:modelValue'(value: string) {
            updates.push(value);
            model.value = value;
          },
        }),
    });
    const container = document.createElement('div');
    container.innerHTML = await commands.renderSearchBox(model.value, defaultValue);
    document.body.append(container);
    let mounted = false;
    try {
      const input = container.querySelector<HTMLInputElement>('input[type="search"]');
      const form = input?.form;
      if (!input || !form) throw new Error('Expected a server-rendered search input and form');
      expect(input.value).toBe('Owner');
      expect(input.getAttribute('value')).toBe('Owner');
      const inputEvents: boolean[] = [];
      input.addEventListener('input', (event) => inputEvents.push(event.isTrusted));
      input.focus();
      await userEvent.keyboard('{End}{Space}');
      expect(document.activeElement).toBe(input);
      expect(input.value).toBe('Owner ');
      expect(new FormData(form).get('q')).toBe('Owner ');
      expect(inputEvents).toEqual([true]);

      app.mount(container);
      mounted = true;
      await nextTick();
      expect(container.querySelector('input[type="search"]')).toBe(input);
      expect(input.form).toBe(form);
      expect(document.activeElement).toBe(input);
      expect(updates).toEqual([]);
      expect(model.value).toBe('Owner');
      expect(inputEvents).toEqual([true]);
      expect(input.getAttribute('value')).toBe(defaultValue);
      expect(input.defaultValue).toBe(defaultValue ?? '');
      expect({ value: input.value, submitted: new FormData(form).get('q') }).toEqual({
        value: 'Owner',
        submitted: 'Owner',
      });

      await userEvent.keyboard('{Home}{Space}');
      await nextTick();
      expect(document.activeElement).toBe(input);
      expect(input.value).toBe(' Owner');
      expect([input.selectionStart, input.selectionEnd]).toEqual([1, 1]);
      expect(new FormData(form).get('q')).toBe(' Owner');
      expect(inputEvents).toEqual([true, true]);
      expect(model.value).toBe('Owner');
      expect(updates).toEqual(['Owner']);

      await userEvent.tab();
      expect(document.activeElement).not.toBe(input);
      expect(input.value).toBe('Owner');
      expect(new FormData(form).get('q')).toBe('Owner');
      expect(updates).toEqual(['Owner']);
    } finally {
      if (mounted) app.unmount();
      container.remove();
    }
  },
);

test('SearchBox does not resurrect an input dispatched in the same task as native reset', async () => {
  const updates: string[] = [];
  const { input, internal, model } = await renderFormOwners({
    onModelUpdate: (value) => updates.push(value),
  });
  expect(input.value).toBe('');
  expect(input.form).toBe(internal);

  const settled = afterNativeReset(internal);
  editQuery(input, 'changed');
  internal.reset();
  expect(input.value).toBe('');
  expect(new FormData(internal).get('term')).toBe('');
  await settled;

  expect({
    dom: input.value,
    model: model.textContent,
    submitted: new FormData(internal).get('term'),
  }).toEqual({ dom: '', model: '', submitted: '' });
  expect(updates).toEqual(['changed', '']);
});

test.each([
  { response: 'refuse', expected: 'controlled', updated: 'default' },
  { response: 'accept', expected: 'default', updated: 'default' },
  { response: 'transform', expected: 'DEFAULT', updated: 'default' },
  { response: 'supersede', expected: 'newer', updated: 'newer' },
] as const)(
  'SearchBox lets the owner $response a same-task reset when the refused edit equals the default',
  async ({ response, expected, updated }) => {
    const model = shallowRef('controlled');
    const updates: string[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h(SearchBox, {
            label: 'Search',
            modelValue: model.value,
            defaultValue: 'default',
            'onUpdate:modelValue'(value: string) {
              updates.push(value);
              if (updates.length !== 2) return;
              if (response === 'accept' || response === 'supersede') model.value = value;
              if (response === 'transform') model.value = value.toUpperCase();
            },
          }),
      ),
    );
    const input = view.getByRole('searchbox', { name: fieldName('Search') }).element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
    const settled = afterNativeReset(form);
    editQuery(input, 'default');
    form.reset();
    expect(input.value).toBe('default');
    if (response === 'supersede') editQuery(input, updated);
    await settled;

    expect(updates).toEqual(['default', updated]);
    expect([model.value, input.value, new FormData(form).get('q')]).toEqual([
      expected,
      expected,
      expected,
    ]);
  },
);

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

test('SearchBox honors canceled reset, subsequent input and later authoritative model writes', async () => {
  const updates: string[] = [];
  const { view, input, external, model } = await renderFormOwners({
    externalQuery: true,
    onModelUpdate: (value) => updates.push(value),
  });
  const field = view.getByRole('searchbox');
  await field.click();
  editQuery(input, 'before reset');
  await nextTick();
  const canceled = afterNativeReset(external);
  external.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  external.reset();
  await canceled;
  expect(updates).toEqual(['before reset']);
  expect(input.value).toBe('before reset');

  const followedByEdit = afterNativeReset(external);
  external.reset();
  // Let Vue and the reset observer see the default before issuing a newer edit.
  await nextTick();
  editQuery(input, 'after reset');
  await followedByEdit;
  expect(updates).toEqual(['before reset', 'after reset']);
  expect(input.value).toBe('after reset');
  expect(model.textContent).toBe('after reset');
  expect(new FormData(external).get('term')).toBe('after reset');

  const followedByComposition = afterNativeReset(external);
  external.reset();
  input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
  input.value = 'やま';
  input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
  await followedByComposition;
  expect(updates).toEqual(['before reset', 'after reset']);
  expect(input.value).toBe('やま');
  expect(model.textContent).toBe('after reset');
  input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  await nextTick();
  expect(model.textContent).toBe('やま');

  const followedByParentWrite = afterNativeReset(external);
  editQuery(input, 'before native reset');
  external.reset();
  await view.rerender({ parentValue: 'new owner value' });
  await followedByParentWrite;
  expect(updates).toEqual(['before reset', 'after reset', 'やま', 'before native reset']);
  expect(input.value).toBe('new owner value');
  expect(model.textContent).toBe('new owner value');
  expect(new FormData(external).get('term')).toBe('new owner value');
  expect(field.element()).toBe(input);
  await expect.element(field).toHaveFocus();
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

test.each([
  { laterEdit: 'no subsequent edit', expected: 'Seed' },
  { laterEdit: 'silent write', expected: 'Script' },
  { laterEdit: 'silent write equal to the reflected default', expected: 'Next' },
  { laterEdit: 'same-task input', expected: 'Typed' },
] as const)(
  'SearchBox reconciles a default change queued with reset ($laterEdit)',
  async ({ laterEdit, expected }) => {
    const fallback = shallowRef('Seed');
    const supportText = shallowRef('Help');
    const updates: string[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h(SearchBox, {
            label: 'Search',
            defaultValue: fallback.value,
            supportText: supportText.value,
            'onUpdate:modelValue': (value: string) => updates.push(value),
          }),
      ),
    );
    const field = view.getByRole('searchbox');
    const input = field.element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
    const inputEvents: boolean[] = [];
    input.addEventListener('input', (event) => inputEvents.push(event.isTrusted));
    await field.fill('Local');
    expect(inputEvents).toEqual([true]);
    expect(updates).toEqual(['Local']);

    const settled = afterNativeReset(form);
    form.reset();
    expect(input.value).toBe('Seed');
    fallback.value = 'Next';
    if (laterEdit === 'same-task input') editQuery(input, expected);
    if (laterEdit.startsWith('silent write')) {
      await nextTick();
      expect(input.value).toBe('Next');
      input.value = expected;
    }
    await settled;

    const expectedUpdates = ['Local', laterEdit === 'same-task input' ? expected : 'Seed'];
    expect(updates).toEqual(expectedUpdates);
    expect([input.defaultValue, input.value, new FormData(form).get('q')]).toEqual([
      'Next',
      expected,
      expected,
    ]);

    supportText.value = 'Updated help';
    await nextTick();
    expect([input.value, new FormData(form).get('q')]).toEqual([expected, expected]);
    expect(updates).toEqual(expectedUpdates);
    expect(field.element()).toBe(input);
    expect(document.activeElement).toBe(input);

    const nextReset = afterNativeReset(form);
    form.reset();
    expect(new FormData(form).get('q')).toBe('Next');
    await nextReset;
    expect(updates).toEqual([...expectedUpdates, 'Next']);
    expect([input.value, new FormData(form).get('q')]).toEqual(['Next', 'Next']);
    expect(inputEvents).toEqual(laterEdit === 'same-task input' ? [true, false] : [true]);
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
      blockSize: 'sm',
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

test('SearchBox keeps an empty controlled query when the native reset default changes', async () => {
  const updates: string[] = [];
  const props: InstanceType<typeof SearchBox>['$props'] = {
    label: 'Search',
    modelValue: '',
    query: { required: true },
    'onUpdate:modelValue': (value: string) => updates.push(value),
  };
  const view = await render(SearchBox, { props });
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.click();
  expect(input.getAttribute('value')).toBeNull();
  expect(input.value).toBe('');

  await view.rerender({ defaultValue: 'fallback' });

  expect(input.defaultValue).toBe('fallback');
  expect(input.value).toBe('');
  expect(new FormData(form).get('q')).toBe('');
  expect(input.validity.valueMissing).toBe(true);
  expect(form.checkValidity()).toBe(false);
  expect(updates).toEqual([]);

  const settled = afterNativeReset(form);
  form.reset();
  expect(input.value).toBe('fallback');
  await settled;
  expect(updates).toEqual(['fallback']);
  expect(input.value).toBe('');
  expect(new FormData(form).get('q')).toBe('');
  expect(field.element()).toBe(input);
  await expect.element(field).toHaveFocus();
});

test('SearchBox lets a delegated native input listener accept the trusted draft', async () => {
  const model = shallowRef('');
  const drafts: { value: string; trusted: boolean }[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            onInput(event: Event) {
              if (!(event.target instanceof HTMLInputElement)) return;
              drafts.push({ value: event.target.value, trusted: event.isTrusted });
              model.value = event.target.value;
            },
          },
          h(SearchBox, { label: 'Search', modelValue: model.value }),
        ),
    ),
  );
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const form = nativeForm(view.getByRole('search').element());
  await field.fill('guide');

  await expect.element(field).toHaveValue('guide');
  expect(drafts).toEqual([{ value: 'guide', trusted: true }]);
  expect(model.value).toBe('guide');
  expect(new FormData(form).get('q')).toBe('guide');
});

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

test('SearchBox treats an explicitly undefined model as controlled without replacing the focused input', async () => {
  const bound = shallowRef(true);
  const error = shallowRef<string | undefined>('Try another query.');
  const updates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(SearchBox, {
          label: 'Search',
          defaultValue: 'Guide',
          errorText: error.value,
          ...(bound.value ? { 'model-value': undefined } : {}),
          'onUpdate:modelValue': (value) => {
            updates.push(value);
            error.value = undefined;
          },
        }),
    ),
  );
  const query = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = query.element();
  await expect.element(query).toHaveValue('Guide');
  await query.fill('Rejected');
  await expect.element(query).not.toHaveAttribute('aria-invalid');
  await expect.element(query).toHaveValue('Guide');

  bound.value = false;
  await nextTick();
  await expect.element(query).toHaveFocus();
  await userEvent.keyboard('{End}s');
  await expect.element(query).toHaveValue('Guides');
  bound.value = true;
  await expect.element(query).toHaveValue('Guide');
  expect(query.element()).toBe(input);
  await expect.element(query).toHaveFocus();
  expect(updates).toEqual(['Rejected', 'Guides']);
});

test.each([
  { local: 'local', expected: 'local' },
  { local: undefined, expected: 'default' },
])(
  'SearchBox restores $expected when the query owner releases the input',
  async ({ local, expected }) => {
    const bound = shallowRef(false);
    const supportText = shallowRef('Search help');
    const updates: string[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h(SearchBox, {
            label: 'Search',
            defaultValue: 'default',
            supportText: supportText.value,
            ...(bound.value ? { modelValue: 'server' } : {}),
            'onUpdate:modelValue': (value: string) => updates.push(value),
          }),
      ),
    );
    const field = view.getByRole('searchbox', { name: fieldName('Search') });
    const input = field.element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
    await field.click();
    if (local !== undefined) await field.fill(local);
    expect(new FormData(form).get('q')).toBe(expected);

    bound.value = true;
    await nextTick();
    expect(new FormData(form).get('q')).toBe('server');
    bound.value = false;
    await nextTick();

    expect(input.value).toBe(expected);
    expect(new FormData(form).get('q')).toBe(expected);
    expect(input.defaultValue).toBe('default');

    // A later uncontrolled render must not apply the old local model to the native input.
    input.value = 'native value';
    supportText.value = 'Updated search help';
    await nextTick();
    expect(new FormData(form).get('q')).toBe('native value');
    expect(updates).toEqual(local === undefined ? [] : [local]);
    expect(field.element()).toBe(input);
    await expect.element(field).toHaveFocus();
  },
);

test.each([
  { owner: undefined, expected: '', valid: false },
  { owner: '', expected: '  ', valid: true },
] as const)(
  'SearchBox distinguishes a refused trimmed edit from accepted empty whitespace for owner $owner',
  async ({ owner, expected, valid }) => {
    const updates: string[] = [];
    const view = await render(SearchBox, {
      props: {
        label: 'Search',
        modelValue: owner,
        modelModifiers: { trim: true },
        query: { required: true },
        'onUpdate:modelValue': (value: string) => updates.push(value),
      },
    });
    const field = view.getByRole('searchbox', { name: fieldName('Search') });
    const form = nativeForm(view.getByRole('search').element());
    await field.fill('  ');
    await expect.element(field).toHaveValue(expected);
    expect(updates).toEqual(['']);
    expect(new FormData(form).get('q')).toBe(expected);
    expect(form.checkValidity()).toBe(valid);
    await expect.element(field).toHaveFocus();
  },
);

test('SearchBox restores a refused trimmed edit after a same-task native change', async () => {
  const updates: string[] = [];
  const view = await render(SearchBox, {
    props: {
      label: 'Search',
      modelValue: '',
      modelModifiers: { trim: true },
      query: { required: true },
      'onUpdate:modelValue': (value: string) => updates.push(value),
    },
  });
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.click();

  editQuery(input, ' guide ');
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await nextTick();

  expect(updates).toEqual(['guide']);
  expect(input.value).toBe('');
  expect(new FormData(form).get('q')).toBe('');
  expect(input.validity.valueMissing).toBe(true);
  expect(form.checkValidity()).toBe(false);
  expect(field.element()).toBe(input);
  await expect.element(field).toHaveFocus();
});

test('SearchBox v-model.trim normalizes native submission after blur without a parent model update', async () => {
  const model = shallowRef('Guide');
  const trim = shallowRef(true);
  const submissions: FormData[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(SearchBox, {
          label: 'Search',
          modelValue: model.value,
          modelModifiers: { trim: trim.value },
          'onUpdate:modelValue': (value) => (model.value = value),
          onSubmit(event: SubmitEvent) {
            event.preventDefault();
            if (event.currentTarget instanceof HTMLFormElement)
              submissions.push(new FormData(event.currentTarget));
          },
        }),
    ),
  );
  const form = view.getByRole('search');
  const query = form.getByRole('searchbox', { name: fieldName('Search') });
  const input = query.element();
  const submit = form.getByRole('button', { name: '検索' });
  await query.fill('Guide ');
  await expect.element(query).toHaveValue('Guide ');
  expect(model.value).toBe('Guide');
  await submit.click();
  expect(submissions.map((data) => data.get('q'))).toEqual(['Guide']);
  await expect.element(query).toHaveValue('Guide');
  await expect.element(form).not.toHaveAttribute('modelmodifiers');

  await query.click();
  trim.value = false;
  await nextTick();
  expect(query.element()).toBe(input);
  await expect.element(query).toHaveFocus();
  await userEvent.keyboard('{End}{Space}');
  expect(model.value).toBe('Guide ');
  await submit.click();
  expect(submissions.map((data) => data.get('q'))).toEqual(['Guide', 'Guide ']);

  trim.value = true;
  await nextTick();
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  const owner = nativeForm(form.element());
  const settled = afterNativeReset(owner);
  editQuery(input, '  Changed  ');
  expect(model.value).toBe('Changed');
  owner.reset();
  await settled;
  expect(model.value).toBe('');
  expect(input.value).toBe('');
  expect(new FormData(owner).get('q')).toBe('');
  expect(query.element()).toBe(input);
});

test('SearchBox preserves a focused .trim draft accepted by a later query.onInput listener', async () => {
  const model = shallowRef('');
  const updates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(SearchBox, {
          label: 'Search',
          modelValue: model.value,
          modelModifiers: { trim: true },
          'onUpdate:modelValue': (value: string) => updates.push(value),
          query: {
            onInput(event: Event) {
              if (event.target instanceof HTMLInputElement) model.value = event.target.value.trim();
            },
          },
        }),
    ),
  );
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.click();

  input.value = ' guide ';
  input.setSelectionRange(3, 3);
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  // Let both the late owner's render and post-dispatch reconciliation settle.
  await nextTick();
  await nextTick();

  expect({
    model: model.value,
    updates,
    value: input.value,
    selection: [input.selectionStart, input.selectionEnd],
    submitted: new FormData(form).get('q'),
  }).toEqual({
    model: 'guide',
    updates: ['guide'],
    value: ' guide ',
    selection: [3, 3],
    submitted: ' guide ',
  });
  await expect.element(field).toHaveFocus();

  input.dispatchEvent(new Event('change', { bubbles: true }));
  await nextTick();

  expect(model.value).toBe('guide');
  expect(updates).toEqual(['guide']);
  expect(input.value).toBe('guide');
  expect(new FormData(form).get('q')).toBe('guide');
  expect(field.element()).toBe(input);
  await expect.element(field).toHaveFocus();
});

test.each([
  { source: 'the same default', local: undefined, released: ' guide ', caret: 3 },
  { source: 'the same local query', local: 'guide', released: ' guide ', caret: 3 },
  { source: 'a different local query', local: 'local', released: 'local', caret: 5 },
])(
  'SearchBox compares the focused .trim draft with $source on release',
  async ({ local, released, caret }) => {
    const bound = shallowRef(local === undefined);
    const updates: string[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h(SearchBox, {
            label: 'Search',
            defaultValue: 'guide',
            ...(bound.value ? { modelValue: 'guide' } : {}),
            modelModifiers: { trim: true },
            'onUpdate:modelValue': (value: string) => updates.push(value),
          }),
      ),
    );
    const field = view.getByRole('searchbox', { name: fieldName('Search') });
    const input = field.element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
    await field.click();
    if (local !== undefined) {
      editQuery(input, local);
      bound.value = true;
      await nextTick();
    }
    input.value = ' guide ';
    input.setSelectionRange(3, 3);
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await nextTick();

    expect(input.value).toBe(' guide ');
    expect([input.selectionStart, input.selectionEnd]).toEqual([3, 3]);
    expect(new FormData(form).get('q')).toBe(' guide ');

    bound.value = false;
    await nextTick();

    expect({
      value: input.value,
      selection: [input.selectionStart, input.selectionEnd],
      submitted: new FormData(form).get('q'),
    }).toEqual({ value: released, selection: [caret, caret], submitted: released });
    expect(field.element()).toBe(input);
    await expect.element(field).toHaveFocus();

    input.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();

    expect(input.value).toBe(released.trim());
    expect(new FormData(form).get('q')).toBe(released.trim());
    expect(updates).toEqual(local === undefined ? ['guide'] : [local, 'guide']);
  },
);

test('SearchBox normalizes unbound native submission on change with .trim', async () => {
  const updates: string[] = [];
  const view = await render(SearchBox, {
    props: {
      label: 'Search',
      modelModifiers: { trim: true },
      'onUpdate:modelValue': (value: string) => updates.push(value),
    },
  });
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.fill(' Guide ');
  expect(input.value).toBe(' Guide ');
  expect(updates).toEqual(['Guide']);

  await userEvent.tab();

  expect(input.value).toBe('Guide');
  expect(new FormData(form).get('q')).toBe('Guide');
  expect(updates).toEqual(['Guide']);
});

test.each([{ trim: false }, { trim: true }])(
  'SearchBox defers composing edits across model mode changes with trim=$trim',
  async ({ trim }) => {
    const bound = shallowRef(true);
    const model = shallowRef('');
    const supportText = shallowRef('Enter a query.');
    const view = await render(
      defineComponent(
        () => () =>
          h(SearchBox, {
            label: 'Search',
            ...(bound.value ? { modelValue: model.value } : {}),
            modelModifiers: { trim },
            supportText: supportText.value,
            'onUpdate:modelValue': (value) => (model.value = value),
          }),
      ),
    );
    const query = view.getByRole('searchbox', { name: fieldName('Search') });
    const input = query.element();
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
    await query.click();
    for (const [draft, committed, end] of [
      ['やま', ' 山田 ', 'compositionend'],
      ['とうきょう', ' 東京 ', 'change'],
    ] as const) {
      const previous = model.value;
      input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      input.value = draft;
      input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
      bound.value = !bound.value;
      supportText.value = bound.value ? 'Controlled query.' : 'Uncontrolled query.';
      await expect.element(query).toHaveAccessibleDescription(supportText.value);
      expect(model.value).toBe(previous);
      expect(query.element()).toBe(input);
      await expect.element(query).toHaveFocus();
      expect(input.value).toBe(draft);
      input.value = committed;
      input.dispatchEvent(new Event(end, { bubbles: true }));
      expect(model.value).toBe(trim ? committed.trim() : committed);
    }
  },
);

test('SearchBox lets query.onInput ignore composing text and accept the final change fallback', async () => {
  const model = shallowRef('before');
  const composingDrafts: string[] = [];
  const committedDrafts: string[] = [];
  const formInputs: Event[] = [];
  const updates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(SearchBox, {
          label: 'Search',
          modelValue: model.value,
          'onUpdate:modelValue': (value: string) => updates.push(value),
          onInput: (event: Event) => formInputs.push(event),
          query: {
            onInput(event: Event) {
              if (!(event.target instanceof HTMLInputElement)) return;
              if (event instanceof InputEvent && event.isComposing) {
                composingDrafts.push(event.target.value);
                return;
              }
              committedDrafts.push(event.target.value);
              model.value = event.target.value;
            },
          },
        }),
    ),
  );
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.click();

  input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
  input.value = 'とう';
  const composing = new InputEvent('input', { bubbles: true, isComposing: true });
  input.dispatchEvent(composing);
  await nextTick();
  expect(composingDrafts).toEqual(['とう']);
  expect(formInputs).toEqual([composing]);
  expect(committedDrafts).toEqual([]);
  expect(updates).toEqual([]);
  expect(model.value).toBe('before');
  expect(input.value).toBe('とう');

  input.value = '東京';
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await nextTick();

  expect(committedDrafts).toEqual(['東京']);
  expect(formInputs).toEqual([composing]);
  expect(updates).toEqual(['東京']);
  expect(model.value).toBe('東京');
  expect(input.value).toBe('東京');
  expect(new FormData(form).get('q')).toBe('東京');

  input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  await nextTick();
  expect(committedDrafts).toEqual(['東京']);
  expect(updates).toEqual(['東京']);
  expect(field.element()).toBe(input);
  await expect.element(field).toHaveFocus();
});

test.each([{ observeModel: true }, { observeModel: false }])(
  'SearchBox keeps the compositionend fallback at the query and forwards terminal input with observeModel=$observeModel',
  async ({ observeModel }) => {
    const queryInputs: Event[] = [];
    const formInputs: Event[] = [];
    const updates: string[] = [];
    const view = await render(SearchBox, {
      props: {
        label: 'Search',
        query: { onInput: (event: Event) => queryInputs.push(event) },
        onInput: (event: Event) => formInputs.push(event),
        ...(observeModel ? { 'onUpdate:modelValue': (value: string) => updates.push(value) } : {}),
      },
    });
    const field = view.getByRole('searchbox', { name: fieldName('Search') });
    const input = field.element();
    const form = nativeForm(view.getByRole('search').element());
    if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
    await field.click();

    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = 'とう';
    const composing = new InputEvent('input', { bubbles: true, isComposing: true });
    input.dispatchEvent(composing);
    expect(queryInputs).toEqual([composing]);
    expect(formInputs).toEqual([composing]);
    expect(updates).toEqual([]);

    input.value = '東京';
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    expect(queryInputs).toHaveLength(2);
    const fallback = queryInputs[1];
    expect(fallback?.constructor).toBe(Event);
    expect(fallback).toMatchObject({ target: input, bubbles: false, composed: false });
    expect(formInputs).toEqual([composing]);

    const terminal = new InputEvent('input', {
      bubbles: true,
      composed: true,
      inputType: 'insertCompositionText',
      data: '東京',
    });
    input.dispatchEvent(terminal);
    await nextTick();

    expect(queryInputs).toHaveLength(3);
    expect(queryInputs[2]).toBe(terminal);
    expect(formInputs).toHaveLength(2);
    expect(formInputs[1]).toBe(terminal);
    expect(new FormData(form).get('q')).toBe('東京');
    expect(field.element()).toBe(input);
    await expect.element(field).toHaveFocus();
    expect(updates).toEqual(observeModel ? ['東京'] : []);
  },
);

test('SearchBox follows its fallback after owner release without overwriting an active composition', async () => {
  const bound = shallowRef(true);
  const fallback = shallowRef('Seed');
  const updates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(SearchBox, {
          label: 'Search',
          defaultValue: fallback.value,
          ...(bound.value ? { modelValue: 'Owner' } : {}),
          'onUpdate:modelValue': (value: string) => updates.push(value),
        }),
    ),
  );
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.click();
  expect(input.value).toBe('Owner');

  bound.value = false;
  await nextTick();
  expect(input.value).toBe('Seed');
  fallback.value = 'Next';
  await nextTick();
  expect([input.defaultValue, input.value, new FormData(form).get('q')]).toEqual([
    'Next',
    'Next',
    'Next',
  ]);
  expect(updates).toEqual([]);

  input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
  input.value = 'やま';
  input.setSelectionRange(1, 1);
  input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
  fallback.value = 'During composition';
  await nextTick();
  expect(input.defaultValue).toBe('During composition');
  expect([input.value, new FormData(form).get('q')]).toEqual(['やま', 'やま']);
  expect([input.selectionStart, input.selectionEnd]).toEqual([1, 1]);
  expect(updates).toEqual([]);

  input.value = '山田';
  input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  fallback.value = 'After composition';
  await nextTick();
  expect(input.defaultValue).toBe('After composition');
  expect([input.value, new FormData(form).get('q')]).toEqual(['山田', '山田']);
  expect(updates).toEqual(['山田']);
  expect(document.activeElement).toBe(input);
});

test('SearchBox keeps the composing draft when the owner releases a query with an earlier local edit', async () => {
  const bound = shallowRef(false);
  const supportText = shallowRef('Search help');
  const updates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(SearchBox, {
          label: 'Search',
          defaultValue: 'default',
          supportText: supportText.value,
          ...(bound.value ? { modelValue: 'server' } : {}),
          'onUpdate:modelValue': (value: string) => updates.push(value),
        }),
    ),
  );
  const field = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = field.element();
  const form = nativeForm(view.getByRole('search').element());
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await field.fill('local');
  bound.value = true;
  await nextTick();
  expect(input.value).toBe('server');

  input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
  input.value = 'やま';
  input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
  bound.value = false;
  await nextTick();
  expect(input.value).toBe('やま');
  supportText.value = 'Updated search help';
  await nextTick();
  expect(input.value).toBe('やま');
  expect(updates).toEqual(['local']);

  input.value = '山田';
  input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  await nextTick();
  expect(updates).toEqual(['local', '山田']);
  expect(input.value).toBe('山田');
  expect(new FormData(form).get('q')).toBe('山田');

  bound.value = true;
  await nextTick();
  expect(input.value).toBe('server');
  bound.value = false;
  await nextTick();
  expect(input.value).toBe('山田');
  expect(new FormData(form).get('q')).toBe('山田');
  expect(updates).toEqual(['local', '山田']);
  expect(field.element()).toBe(input);
  await expect.element(field).toHaveFocus();
});

test('SearchBox omits a disabled query but submits a focusable readonly query', async () => {
  const view = await render(
    defineComponent(() => () => [
      h('button', { type: 'button' }, 'Before search'),
      h(SearchBox, {
        label: 'Disabled search',
        defaultValue: 'Disabled value',
        query: { disabled: true },
        submitLabel: 'Find disabled',
      }),
      h(SearchBox, {
        label: 'Readonly search',
        defaultValue: 'Readonly value',
        query: { readonly: true },
        submitLabel: 'Find readonly',
      }),
    ]),
  );
  const disabled = view.getByRole('searchbox', { name: fieldName('Disabled search') });
  const readonly = view.getByRole('searchbox', { name: fieldName('Readonly search') });
  await expect.element(disabled).toBeDisabled();
  await expect.element(readonly).toHaveAttribute('readonly');
  await view.getByRole('button', { name: 'Before search' }).click();
  await userEvent.tab();
  await expect.element(view.getByRole('button', { name: 'Find disabled' })).toHaveFocus();
  await userEvent.tab();
  await expect.element(readonly).toHaveFocus();
  await userEvent.keyboard('x');
  await expect.element(readonly).toHaveValue('Readonly value');
  const queryValues = view
    .getByRole('search')
    .elements()
    .map((form) => {
      if (!(form instanceof HTMLFormElement)) throw new Error('Expected native search forms');
      return new FormData(form).get('q');
    });
  expect(queryValues).toEqual([null, 'Readonly value']);
});

test.each([
  { response: 'refuses', accepted: 'guide' },
  { response: 'accepts', accepted: 'form' },
  { response: 'transforms', accepted: 'all' },
])(
  'SearchBox scope preserves native change when its owner $response the edit',
  async ({ response, accepted }) => {
    const value = shallowRef('guide');
    const label = shallowRef('Scope');
    const choices = shallowRef(['all', 'guide', 'form']);
    const changes: unknown[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h(
            SearchBox,
            {
              label: 'Search',
              scope: {
                id: 'document-scope',
                label: label.value,
                name: 'scope',
                value: value.value,
                required: true,
                onInput() {
                  // A trusted input can flush this patch before the native change arrives.
                  if (response !== 'refuses') label.value = 'Document scope';
                },
                onChange(event: Event) {
                  const select = nativeSelect(event.currentTarget);
                  if (!select.form) throw new Error('Expected a form owner');
                  changes.push([
                    'select',
                    event.isTrusted,
                    select.value,
                    new FormData(select.form).get('scope'),
                  ]);
                  if (response !== 'refuses')
                    value.value = response === 'accepts' ? select.value : 'all';
                },
              },
              onChange(event: Event) {
                changes.push(['form', event.isTrusted, nativeSelect(event.target).value]);
              },
            },
            {
              scope: () =>
                choices.value.map((choice) => h('option', { key: choice, value: choice }, choice)),
            },
          ),
      ),
    );
    const select = nativeSelect(view.getByRole('combobox', { name: 'Scope' }).element());
    const form = nativeForm(view.getByRole('search').element());
    expect(select.form).toBe(form);
    expect(select.required).toBe(true);
    expect(select.labels?.[0]?.htmlFor).toBe('document-scope');
    expect([select.value, new FormData(form).get('scope')]).toEqual(['guide', 'guide']);

    await view.getByRole('combobox', { name: 'Scope' }).click();
    await view.getByRole('option', { name: 'form', exact: true }).click();
    await expect.element(select).toHaveValue(accepted);
    expect(changes).toEqual([
      ['select', true, 'form', 'form'],
      ['form', true, 'form'],
    ]);
    expect(new FormData(form).get('scope')).toBe(accepted);
    expect(view.getByRole('combobox', { name: label.value }).element()).toBe(select);

    label.value = 'Updated scope';
    choices.value = ['other', 'all', 'guide', 'form'];
    value.value = 'other';
    await nextTick();
    expect(view.getByRole('combobox', { name: 'Updated scope' }).element()).toBe(select);
    expect([select.value, new FormData(form).get('scope')]).toEqual(['other', 'other']);
    choices.value = ['all', 'guide', 'form'];
    await nextTick();
    expect([select.value, new FormData(form).get('scope')]).toEqual(['all', 'all']);
    choices.value = ['all', 'other', 'guide', 'form'];
    await nextTick();
    expect([select.value, new FormData(form).get('scope')]).toEqual(['other', 'other']);
    expect(changes).toHaveLength(2);
  },
);

test.each(['accepts', 'refuses'])(
  'SearchBox scope matches React when the form input capture patches before its owner $0 the change',
  async (response) => {
    const value = shallowRef('guide');
    const label = shallowRef('Scope');
    const events: unknown[] = [];
    function note(name: string, event: Event) {
      const select = nativeSelect(event.target);
      if (!select.form) throw new Error('Expected a form owner');
      events.push([name, event.isTrusted, select.value, new FormData(select.form).get('scope')]);
      return select.value;
    }
    const view = await render(
      defineComponent(
        () => () =>
          h(
            SearchBox,
            {
              label: 'Search',
              scope: {
                label: label.value,
                name: 'scope',
                value: value.value,
                onChange(event: Event) {
                  const proposed = note('select change', event);
                  if (response === 'accepts') value.value = proposed;
                },
              },
              onInputCapture(event: Event) {
                note('form input capture', event);
                label.value = 'Document scope';
              },
              onChange: (event: Event) => note('form change', event),
            },
            {
              scope: () =>
                ['all', 'guide', 'form'].map((choice) =>
                  h('option', { key: choice, value: choice }, choice),
                ),
            },
          ),
      ),
    );
    const form = nativeForm(view.getByRole('search').element());
    await view.getByRole('combobox', { name: 'Scope' }).click();
    await view.getByRole('option', { name: 'form', exact: true }).click();
    const select = nativeSelect(view.getByRole('combobox', { name: 'Document scope' }).element());
    expect(events).toEqual([
      ['form input capture', true, 'form', 'form'],
      ['select change', true, 'guide', 'guide'],
      ['form change', true, 'guide', 'guide'],
    ]);
    expect([select.value, new FormData(form).get('scope')]).toEqual(['guide', 'guide']);
  },
);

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

test('SearchBox scope default selects the initial option, stays editable, and resets natively', async () => {
  const defaultValue = shallowRef('guide');
  const changes: unknown[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(
          SearchBox,
          {
            label: 'Search',
            scope: {
              label: 'Scope',
              name: 'scope',
              defaultValue: defaultValue.value,
              onChange(event: Event) {
                changes.push([event.isTrusted, nativeSelect(event.currentTarget).value]);
              },
            },
          },
          {
            scope: () => [
              h('option', 'All'),
              h('optgroup', { label: 'Documents' }, [
                h('option', { value: 'guide' }, 'Guide'),
                h('option', { value: 'form' }, 'Form'),
              ]),
            ],
          },
        ),
    ),
  );
  const select = nativeSelect(view.getByRole('combobox', { name: 'Scope' }).element());
  const form = nativeForm(view.getByRole('search').element());
  expect([select.value, new FormData(form).get('scope')]).toEqual(['guide', 'guide']);
  expect(select.selectedOptions[0]?.defaultSelected).toBe(true);

  await view.getByRole('combobox', { name: 'Scope' }).click();
  await view.getByRole('option', { name: 'Form', exact: true }).click();
  expect(changes).toEqual([[true, 'form']]);
  defaultValue.value = 'All';
  await nextTick();
  expect([select.value, new FormData(form).get('scope')]).toEqual(['form', 'form']);
  form.reset();
  expect([select.value, new FormData(form).get('scope')]).toEqual(['guide', 'guide']);
  expect(changes).toEqual([[true, 'form']]);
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

test.each([
  { selection: 'defaultValue', useInitialValue: true, clientValue: 'guide', hydrated: 'form' },
  { selection: 'defaultValue', useInitialValue: false, clientValue: 'guide', hydrated: 'guide' },
  { selection: 'value', useInitialValue: true, clientValue: 'guide', hydrated: 'form' },
  { selection: 'value', useInitialValue: false, clientValue: 'guide', hydrated: 'guide' },
  { selection: 'value', useInitialValue: true, clientValue: 'all', hydrated: 'all' },
  { selection: 'defaultValue', useInitialValue: true, clientValue: 'all', hydrated: 'all' },
] satisfies (SearchBoxSSRScope & { clientValue: string; hydrated: string })[])(
  'SearchBox scope with $selection $clientValue and SSR opt-in $useInitialValue hydrates a native edit to $hydrated',
  async ({ hydrated, clientValue, ...scope }) => {
    const callbacks: [boolean, string][] = [];
    const scopeValue = shallowRef(clientValue);
    const app = createSearchBoxScopeApp(scope, {
      scopeValue,
      onScopeChange(event) {
        callbacks.push([event.isTrusted, nativeSelect(event.currentTarget).value]);
      },
    });
    const container = document.createElement('div');
    container.innerHTML = await commands.renderSearchBox(null, null, scope);
    document.body.append(container);
    let mounted = false;
    try {
      const select = nativeSelect(container.querySelector('select'));
      const form = select.form;
      if (!form) throw new Error('Expected a server-rendered form');
      const selection = () => [select.value, new FormData(form).get('scope')];
      const resetBaseline = () =>
        Array.from(select.options).find((option) => option.defaultSelected)?.value;
      const changes: boolean[] = [];
      select.addEventListener('change', (event) => changes.push(event.isTrusted));
      const serverValue = scope.useInitialValue ? 'guide' : 'all';
      expect(selection()).toEqual([serverValue, serverValue]);
      expect(resetBaseline()).toBe(scope.useInitialValue ? 'guide' : undefined);

      await page.getByRole('combobox', { name: 'Scope' }).click();
      await page.getByRole('option', { name: 'form', exact: true }).click();
      expect(selection()).toEqual(['form', 'form']);
      expect(changes).toEqual([true]);

      app.mount(container);
      mounted = true;
      await nextTick();
      expect(container.querySelector('select')).toBe(select);
      expect(select.form).toBe(form);
      expect(selection()).toEqual([hydrated, hydrated]);
      if (scope.selection === 'defaultValue' || scope.useInitialValue) {
        const defaultValue = scope.selection === 'defaultValue' ? clientValue : serverValue;
        expect(resetBaseline()).toBe(defaultValue);
        form.reset();
        expect(selection()).toEqual([defaultValue, defaultValue]);
      }
      expect(changes).toEqual([true]);
      expect(callbacks).toEqual([]);

      if (scope.selection === 'value' && scope.useInitialValue && clientValue === 'guide') {
        const field = page.getByRole('combobox', { name: 'Scope' });
        await field.click();
        await page.getByRole('option', { name: 'all', exact: true }).click();
        await expect.element(field).toHaveValue('guide');
        expect(changes).toEqual([true, true]);
        expect(callbacks).toEqual([[true, 'all']]);
        scopeValue.value = 'form';
        await nextTick();
        expect(selection()).toEqual(['form', 'form']);
        expect(changes).toEqual([true, true]);
        expect(callbacks).toEqual([[true, 'all']]);
      }
    } finally {
      if (mounted) app.unmount();
      container.remove();
    }
  },
);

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

test('SearchBox synchronizes v-model with a native reset without overriding cancellation', async () => {
  const model = shallowRef<string>();
  const error = shallowRef<string | undefined>('Initial error');
  const cancelReset = shallowRef(true);
  const view = await render(
    defineComponent(
      () => () =>
        h(
          SearchBox,
          {
            label: 'Search',
            defaultValue: 'Original',
            errorText: error.value,
            modelValue: model.value,
            'onUpdate:modelValue': (value) => (model.value = value),
            onReset(event: Event) {
              if (cancelReset.value) event.preventDefault();
              else error.value = undefined;
            },
          },
          { detail: () => h('label', [h('input', { type: 'checkbox', name: 'flag' }), 'Flag']) },
        ),
    ),
  );
  const query = view.getByRole('searchbox', { name: fieldName('Search') });
  const input = query.element();
  if (!(input instanceof HTMLInputElement)) throw new Error('Expected a native search input');
  await expect.element(query).toHaveValue('Original');
  model.value = 'External change';
  await expect.element(query).toHaveValue('External change');
  expect(query.element()).toBe(input);
  await query.fill('Changed');
  expect(model.value).toBe('Changed');
  expect(input.defaultValue).toBe('Original');

  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await view.getByRole('checkbox', { name: 'Flag' }).click();
  const reset = view.getByRole('button', { name: '検索条件をクリア' });
  await reset.click();
  await expect.element(query).toHaveValue('Changed');
  await expect.element(view.getByRole('checkbox', { name: 'Flag' })).toBeChecked();
  expect(model.value).toBe('Changed');

  cancelReset.value = false;
  await reset.click();
  await expect.poll(() => model.value).toBe('Original');
  await expect.element(query).toHaveValue('Original');
  await expect.element(query).not.toHaveAttribute('aria-invalid');
  await expect.element(view.getByRole('checkbox', { name: 'Flag' })).not.toBeChecked();
});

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
