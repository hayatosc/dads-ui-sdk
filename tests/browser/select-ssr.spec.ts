import { expect, test, type Locator } from '@playwright/test';
import vue from '@vitejs/plugin-vue';
import { createServer, type ViteDevServer } from 'vite';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';

const fixture = '/tests/vue/SelectSsrForm.vue';
const authorFixture = '/tests/vue/SelectSsrAuthorForm.vue';
const clientEntry = '/tests/vue/select-ssr.client.ts';
let server: ViteDevServer;
let address: URL;
let html: string;
let authorHtml: string;

test.beforeAll(async () => {
  server = await createServer({
    configFile: false,
    cacheDir: '.artifacts/select-ssr-vite',
    plugins: [vue()],
    appType: 'custom',
    optimizeDeps: {
      entries: [clientEntry.slice(1)],
      rolldownOptions: {
        transform: {
          define: {
            __VUE_OPTIONS_API__: 'true',
            __VUE_PROD_DEVTOOLS__: 'false',
            __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
          },
        },
      },
    },
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  });
  await server.listen();
  const port = server.httpServer?.address();
  if (!port || typeof port === 'string') throw new Error('Expected a Vite TCP server');
  address = new URL(`http://127.0.0.1:${port.port}/select-ssr-test`);
  const { default: Form } = await server.ssrLoadModule(fixture);
  html = await renderToString(createSSRApp(Form));
  const { default: AuthorForm } = await server.ssrLoadModule(authorFixture);
  authorHtml = await renderToString(createSSRApp(AuthorForm));
});

test.afterAll(async () => server?.close());

async function selection(field: Locator) {
  return field.evaluate((element) => {
    if (!(element instanceof HTMLSelectElement) || !element.form) {
      throw new Error('Expected a native select with a form');
    }
    return {
      displayed: element.selectedOptions[0]?.label,
      submitted: new FormData(element.form).get(element.name),
      valueMissing: element.validity.valueMissing,
      defaults: Array.from(element.options)
        .filter((option) => option.defaultSelected)
        .map((option) => option.label),
    };
  });
}

test('compiled Vue Select replaces unkeyed option nodes when its conditional CSR slot switches', async ({
  page,
}) => {
  await page.route(address.href, (route) =>
    route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: '<!doctype html><div id="app"></div>',
    }),
  );
  await page.goto(address.href);
  await page.evaluate(async (path) => {
    const { mountSelectForm } = await import(path);
    mountSelectForm();
  }, clientEntry);

  const field = page.locator('select[name="branch"]');
  await field.selectOption('west');
  expect(await selection(field)).toEqual({
    displayed: '西口',
    submitted: 'west',
    valueMissing: false,
    defaults: [],
  });
  const original = await field.elementHandle();
  const originalFirst = await field.locator('option').first().elementHandle();
  const originalSecond = await field.locator('option').last().elementHandle();
  await page.getByRole('button', { name: '受付場所を切り替える' }).click();
  expect(await field.evaluate((element, original) => element === original, original)).toBe(true);
  const originalOptionsRetained = await field.evaluate(
    (element, nodes) => nodes.some((node) => element.contains(node)),
    [originalFirst, originalSecond],
  );
  expect({ selection: await selection(field), originalOptionsRetained }).toEqual({
    selection: { displayed: '北口', submitted: 'north', valueMissing: false, defaults: [] },
    originalOptionsRetained: false,
  });
});

test('compiled Vue Select applies authored .prop and .attr selection changes after hydration', async ({
  page,
}) => {
  await page.route(address.href, (route) =>
    route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><div id="app">${html}</div>`,
    }),
  );
  await page.goto(address.href);
  await page.evaluate(async (path) => {
    const { hydrateSelectForm } = await import(path);
    hydrateSelectForm();
  }, clientEntry);

  const prop = page.locator('select[name="selected-prop"]');
  const attr = page.locator('select[name="selected-attr"]');
  const initial = {
    displayed: '初期値',
    submitted: 'second',
    valueMissing: false,
    defaults: ['初期値'],
  };
  const edited = { ...initial, displayed: '最初', submitted: 'first' };
  for (const field of [prop, attr]) {
    expect(await selection(field)).toEqual(initial);
    await field.focus();
    await field.press('ArrowUp');
    expect(await selection(field)).toEqual(edited);
  }

  const mutations = await page.locator('#select-forced-defaults').evaluate(async (button) => {
    if (!(button instanceof HTMLButtonElement)) throw new Error('Expected a native button');
    const options = document.querySelectorAll('select[name^="selected-"] option[value="second"]');
    const observer = new MutationObserver(() => {});
    for (const option of options) observer.observe(option, { attributeFilter: ['selected'] });
    button.click();
    await Promise.resolve();
    const mutations = observer
      .takeRecords()
      .map(({ target }) => target.parentElement?.getAttribute('name'));
    observer.disconnect();
    return mutations;
  });
  expect(mutations).toHaveLength(2);
  expect(mutations).toEqual(expect.arrayContaining(['selected-attr', 'selected-prop']));
  await expect(attr).toBeFocused();
  expect(await selection(prop)).toEqual(initial);
  expect(await selection(attr)).toEqual(edited);
  await expect(prop.locator('option').last()).toHaveAttribute('selected', '');
  await expect(attr.locator('option').last()).toHaveAttribute('selected', 'true');

  await page.getByRole('button', { name: '初期値に戻す' }).click();
  expect(await selection(prop)).toEqual(initial);
  expect(await selection(attr)).toEqual(initial);
});

for (const [author, displayed, submitted] of [
  ['plain', 'Mail (last)', 'mail'],
  ['desk', 'Desk', 'desk'],
  ['third', 'Appointment', 'appointment'],
  ['none', undefined, null],
] as const) {
  test(`compiled Vue Select retains the native option after ${author} hydration`, async ({
    page,
  }) => {
    const url = new URL(address);
    url.searchParams.set('author', author);
    await page.route(url.href, (route) =>
      route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: `<!doctype html><div id="app">${authorHtml}</div>`,
      }),
    );
    await page.goto(url.href);

    const fields = page.getByRole('combobox');
    const originalOptions = await fields.locator('option').elementHandles();
    for (const field of await fields.all()) {
      expect(await selection(field)).toMatchObject({ displayed: 'Desk', defaults: ['Desk'] });
      await field.focus();
      await field.press('End');
      expect(await selection(field)).toMatchObject({ displayed: 'Mail (last)', submitted: 'mail' });
    }
    await page.evaluate(async (path) => {
      const { hydrateSelectAuthorForm } = await import(path);
      hydrateSelectAuthorForm();
    }, clientEntry);

    expect(
      await fields
        .locator('option')
        .evaluateAll(
          (options, originals) =>
            options.length === originals.length &&
            options.every((option, index) => option === originals[index]),
          originalOptions,
        ),
    ).toBe(true);
    const defaults = author === 'desk' ? [] : ['Desk'];
    for (const field of await fields.all()) {
      expect(await selection(field)).toMatchObject({ displayed, submitted, defaults });
    }
    await expect(page.locator('#author-proposals')).toHaveText('0');

    await page.getByRole('button', { name: 'Update model and options' }).click();
    await expect(fields.first().locator('option').last()).toHaveAttribute('title', 'Revision 1');
    expect(await selection(fields.first())).toMatchObject({ displayed, submitted, defaults });
    expect(await selection(fields.last())).toMatchObject({
      displayed: 'Appointment',
      submitted: 'appointment',
      defaults,
    });
    await expect(page.locator('#author-proposals')).toHaveText('0');

    const reset = await page.locator('form').evaluate((form) => {
      if (!(form instanceof HTMLFormElement)) throw new Error('Expected a native form');
      form.reset();
      return Object.fromEntries(new FormData(form));
    });
    const resetValue = author === 'desk' ? '' : 'desk';
    expect(reset).toEqual({ 'default-author': resetValue, 'controlled-author': resetValue });
  });
}

test('compiled Vue Select preserves a native edit across an inherited .selected binding', async ({
  page,
}) => {
  await page.route(address.href, (route) =>
    route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><div id="app">${html}</div>`,
    }),
  );
  await page.goto(address.href);

  const field = page.locator('select[name="inherited-selected"]');
  const original = await field.elementHandle();
  const originalOptions = await field.locator('option').elementHandles();
  const initial = { displayed: 'Desk', submitted: 'desk', valueMissing: false, defaults: ['Desk'] };
  const edited = { ...initial, displayed: 'Mail', submitted: 'mail' };
  expect(await selection(field)).toEqual(initial);
  await field.focus();
  await field.press('End');
  expect(await selection(field)).toEqual(edited);

  await page.evaluate(async (path) => {
    const { hydrateSelectForm } = await import(path);
    hydrateSelectForm();
  }, clientEntry);

  expect(
    await field.evaluate(
      (field, [select, ...options]) =>
        field === select &&
        field instanceof HTMLSelectElement &&
        field.options.length === options.length &&
        Array.from(field.options).every((option, index) => option === options[index]),
      [original, ...originalOptions],
    ),
  ).toBe(true);
  await expect(page.locator('#inherited-proposals')).toHaveText('0');
  expect(await selection(field)).toEqual(edited);
  await page.getByRole('button', { name: '初期値に戻す' }).click();
  expect(await selection(field)).toEqual(initial);
});

for (const preEdited of [false, true]) {
  test(`compiled Vue Select submits its server default and hydrates ${preEdited ? 'a native edit' : 'unchanged'}`, async ({
    page,
  }) => {
    const hydrationErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'warning' || message.type() === 'error') {
        hydrationErrors.push(message.text());
      }
    });
    page.on('pageerror', (error) => hydrationErrors.push(error.message));
    await page.route(address.href, (route) =>
      route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: `<!doctype html><div id="app">${html}</div>`,
      }),
    );
    await page.goto(address.href);
    expect(html).toContain('value="counter &quot;A&quot; &lt;B&gt; &amp; &#39;C&#39;"');

    const controlled = page.locator('select[name="controlled"]');
    const unbound = page.locator('select[name="unbound"]');
    const delivery = page.locator('select[name="delivery"]');
    const room = page.locator('select[name="room"]');
    const defaultRoom = page.locator('select[name="default-room"]');
    const unchosen = page.locator('select[name="unchosen"]');
    const booleanDefault = page.locator('select[name="boolean-default"]');
    const booleanModel = page.locator('select[name="boolean-model"]');
    const initialTrue = {
      displayed: 'はい',
      submitted: 'true',
      valueMissing: false,
      defaults: ['はい'],
    };
    const initialFalse = {
      displayed: 'いいえ',
      submitted: 'false',
      valueMissing: false,
      defaults: ['いいえ'],
    };
    const initial = {
      displayed: '窓口',
      submitted: '窓口',
      valueMissing: false,
      defaults: ['窓口'],
    };
    const edited = { ...initial, displayed: 'オンライン', submitted: 'オンライン' };
    const initialDelivery = {
      displayed: '窓口で受け取る',
      submitted: `counter "A" <B> & 'C'`,
      valueMissing: false,
      defaults: ['窓口で受け取る'],
    };
    const editedDelivery = { ...initialDelivery, displayed: '郵送', submitted: 'mail' };
    const counterOption = delivery.locator('option[label="窓口で受け取る"]');
    const opaqueOption = delivery.getByRole('option', { name: '遠隔' });
    await expect(counterOption).toHaveText('受付で受け取る');
    await expect(opaqueOption).toHaveCount(1);
    const duplicate = {
      displayed: '別館',
      submitted: null,
      valueMissing: false,
      defaults: ['第2室', '別館'],
    };
    expect(await selection(controlled)).toEqual(initial);
    expect(await selection(unbound)).toEqual(initial);
    expect(await selection(delivery)).toEqual(initialDelivery);
    expect(await selection(room)).toEqual(duplicate);
    expect(await selection(defaultRoom)).toEqual(duplicate);
    const prompt = unchosen.locator('option').first();
    await expect(prompt).toBeEnabled();
    const empty = {
      displayed: '選択してください',
      submitted: '',
      valueMissing: true,
      defaults: ['選択してください'],
    };
    expect(await selection(unchosen)).toEqual(empty);
    const booleanSelections = async () => ({
      default: await selection(booleanDefault),
      model: await selection(booleanModel),
    });
    expect(await booleanSelections()).toEqual({ default: initialTrue, model: initialFalse });

    if (preEdited) {
      for (const [field, choice] of [
        [delivery, editedDelivery],
        [controlled, edited],
        [unbound, edited],
      ] as const) {
        await field.focus();
        await field.press('ArrowUp');
        expect(await selection(field)).toEqual(choice);
      }
    }
    const original = await controlled.elementHandle();
    await page.evaluate(async (path) => {
      const { hydrateSelectForm } = await import(path);
      hydrateSelectForm();
    }, clientEntry);

    expect(await controlled.evaluate((field, original) => field === original, original)).toBe(true);
    expect(await selection(controlled)).toEqual(preEdited ? edited : initial);
    expect(await selection(unbound)).toEqual(preEdited ? edited : initial);
    expect(await selection(delivery)).toEqual(preEdited ? editedDelivery : initialDelivery);
    await expect(opaqueOption).toHaveCount(1);
    expect(await selection(room)).toEqual(duplicate);
    expect(await selection(defaultRoom)).toEqual(duplicate);
    expect(await selection(unchosen)).toEqual(empty);
    expect(await booleanSelections()).toEqual({ default: initialTrue, model: initialFalse });
    if (preEdited) await expect(unbound).toBeFocused();
    await expect(page.locator('#observations')).toHaveText('窓口 / 2 (number) / 0 / 0');

    await page.getByRole('button', { name: '店舗情報を更新する' }).click();
    await expect(counterOption).toHaveAttribute('title', '店舗 1');
    expect(await selection(delivery)).toEqual(preEdited ? editedDelivery : initialDelivery);

    await page.getByRole('button', { name: '初期値に戻す' }).click();
    expect(await selection(controlled)).toEqual(initial);
    expect(await selection(unbound)).toEqual(initial);
    expect(await selection(delivery)).toEqual(initialDelivery);
    expect(await selection(room)).toEqual(duplicate);
    expect(await selection(defaultRoom)).toEqual(duplicate);
    await expect(page.locator('#observations')).toHaveText('窓口 / 2 (number) / 0 / 0');

    // After hydration, the same component mounted afresh uses the original CSR policy.
    await page.getByRole('button', { name: '受付方法を置き換える' }).click();
    expect(await selection(controlled)).toEqual({ ...initial, defaults: ['選択してください'] });
    await room.selectOption({ label: '第1室' });
    await expect(page.locator('#observations')).toHaveText('窓口 / 1 (number) / 0 / 1');

    await delivery.focus();
    await delivery.press('ArrowUp');
    expect(await selection(delivery)).toEqual(editedDelivery);
    await page.getByRole('button', { name: '窓口受け取りを選択する' }).click();
    expect(await selection(delivery)).toEqual(initialDelivery);
    await page.getByRole('button', { name: '後で選ぶ選択肢を置き換える' }).click();
    const replacementDelivery = {
      displayed: '後で選ぶ',
      submitted: 'later',
      valueMissing: false,
      defaults: ['窓口で受け取る', '後で選ぶ'],
    };
    expect(await selection(delivery)).toEqual(replacementDelivery);
    await delivery.focus();
    await delivery.press('ArrowUp');
    await page.getByRole('button', { name: '初期値に戻す' }).click();
    expect(await selection(delivery)).toEqual(replacementDelivery);

    await booleanDefault.selectOption('false');
    expect(await selection(booleanDefault)).toEqual({ ...initialFalse, defaults: ['はい'] });
    await expect(page.locator('#boolean-change')).toHaveText('false (boolean)');
    expect(hydrationErrors).toEqual([]);
  });
}
