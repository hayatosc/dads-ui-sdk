import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { createApp, h, KeepAlive, nextTick, shallowRef, Teleport } from 'vue';
import { render } from 'vitest-browser-vue';
import { FileUpload } from '@dads-ui/vue/file-upload';
import Example from '../../apps/docs/src/examples/vue/file-upload.vue';

const pdf = (name: string, bytes = 1) =>
  new File([new Uint8Array(bytes)], name, { type: 'application/pdf' });

function input(element: Element) {
  if (!(element instanceof HTMLInputElement)) throw new Error('Expected a native input');
  return element;
}

function formOwner(input: HTMLInputElement) {
  if (!input.form) throw new Error('Expected a form owner');
  return input.form;
}

function fileNames(form: HTMLFormElement) {
  return new FormData(form)
    .getAll('documents')
    .flatMap((value) => (value instanceof File && value.name ? [value.name] : []));
}

function transfer(...files: File[]) {
  const data = new DataTransfer();
  for (const file of files) data.items.add(file);
  return data;
}

function drag(target: EventTarget, type: string, dataTransfer: DataTransfer) {
  return target.dispatchEvent(
    new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }),
  );
}

function dropArea(fieldset: Element) {
  const area = fieldset.querySelector('fieldset > div:has(> div > p)');
  if (!area) throw new Error('Expected a local drop area');
  return area;
}

const overlaySelector = 'div[aria-hidden="true"]:has(> div > span + span)';

test('FileUpload example uses a native keyboard chooser and retains and describes mixed dropped files', async () => {
  const view = await render(Example);
  const group = view.getByRole('group', { name: '添付資料', exact: true });
  const chooser = group.getByRole('button', { name: '添付資料 ファイルを選択', exact: true });
  const native = input(chooser.element());
  const form = formOwner(native);
  const area = dropArea(group.element());
  const active = group.getByText('ここにドロップできます。', { exact: true });
  const submit = view.getByRole('button', { name: '添付内容を確認' });
  const remove = (name: string) =>
    group.getByRole('button', { name: `${name}を解除`, exact: true });
  const row = (name: string) => remove(name).element().closest('li');

  expect(native.type).toBe('file');
  expect(native.labels?.[0]?.htmlFor).toBe(native.id);
  expect(native.name).toBe('');
  const payload = form.querySelector('input[type=file][name=documents][hidden]');
  expect(payload).toBeInstanceOf(HTMLInputElement);
  expect(payload).not.toBe(native);
  expect(getComputedStyle(area).padding).toBe('32px');
  await expect.element(chooser).toHaveAccessibleDescription(/5件まで/);
  await userEvent.tab();
  await expect.element(chooser).toHaveFocus();
  const clicks: boolean[] = [];
  native.addEventListener('click', (event) => clicks.push(event.isTrusted), { once: true });
  await userEvent.keyboard('{Space}');
  expect(clicks).toEqual([true]);
  await chooser.upload(pdf('one.pdf'));
  await expect.element(group.getByRole('status')).toHaveTextContent('選択中：1個、1B（1バイト）');
  expect(native.files?.length).toBe(0);
  expect(fileNames(form)).toEqual(['one.pdf']);

  const dropped = transfer(
    pdf('two.pdf'),
    new File(['x'], 'wrong.txt', { type: 'text/plain' }),
    pdf('big.pdf', 5 * 1024 ** 2 + 1),
  );
  expect(drag(area, 'dragenter', dropped)).toBe(false);
  await expect.element(active).toBeInTheDocument();
  expect(getComputedStyle(area).outlineWidth).toBe('4px');
  expect(drag(area, 'drop', dropped)).toBe(false);
  await expect.element(active).not.toBeInTheDocument();
  await expect.element(chooser).toHaveFocus();
  expect(row('two.pdf')?.hasAttribute('data-error')).toBe(false);
  expect(row('wrong.txt')?.hasAttribute('data-error')).toBe(true);
  await expect.element(remove('wrong.txt')).toHaveAccessibleDescription(/指定のファイル形式/);
  await expect.element(remove('big.pdf')).toHaveAccessibleDescription(/5MB以下/);
  await expect.element(chooser).toHaveAttribute('aria-invalid', 'true');
  expect(fileNames(form)).toEqual(['one.pdf', 'two.pdf', 'wrong.txt', 'big.pdf']);
  await submit.click();
  await expect.element(chooser).toHaveFocus();
  await expect.element(view.getByText(/確認結果：/)).not.toBeInTheDocument();

  await userEvent.tab();
  await expect.element(group.getByRole('checkbox')).toHaveFocus();
  await userEvent.tab();
  await expect.element(remove('one.pdf')).toHaveFocus();
  await userEvent.tab();
  await expect.element(remove('two.pdf')).toHaveFocus();
  await userEvent.tab();
  await expect.element(remove('wrong.txt')).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(remove('big.pdf')).toHaveFocus();
  await userEvent.keyboard('{Space}');
  await expect.element(remove('two.pdf')).toHaveFocus();
  await expect.element(chooser).not.toHaveAttribute('aria-invalid');
  await submit.click();
  await expect.element(view.getByText('確認結果：one.pdf、two.pdf')).toBeVisible();

  await remove('one.pdf').click();
  await expect.element(remove('two.pdf')).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(chooser).toHaveFocus();
  expect(fileNames(form)).toEqual([]);
});

test('FileUpload includes stored files in exact limits and resets both native payloads unless canceled', async () => {
  const view = await render({
    render: () =>
      h('form', [
        h(
          FileUpload,
          {
            label: 'Attachments',
            name: 'documents',
            existingName: 'stored-id',
            required: true,
            dropArea: 'local',
            maxFiles: 2,
            maxFileBytes: 2,
            maxTotalBytes: 3,
            accept: '.pdf',
            defaultExistingFiles: [{ id: 'old-id', name: 'stored.pdf', size: 1 }],
            id: 'attachments',
            class: ['p-2'],
          },
          {
            label: () => h('strong', 'Application documents'),
            description: () => 'Keep your receipt.',
          },
        ),
        h('button', { type: 'reset' }, 'Reset'),
      ]),
  });
  const group = view.getByRole('group', { name: 'Application documents（必須）' });
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  const native = input(chooser.element());
  const form = formOwner(native);
  const area = dropArea(group.element());
  const alert = group.getByRole('alert');
  const storedIds = () => new FormData(form).getAll('stored-id');
  await expect.element(group).toHaveAttribute('id', 'attachments');
  await expect.element(group).toHaveStyle({ padding: '8px' });
  expect(group.element().firstElementChild?.querySelector('strong')?.textContent).toBe(
    'Application documents',
  );
  await expect.element(chooser).toHaveAccessibleDescription(/Keep your receipt\./);
  expect(native.multiple).toBe(true);
  expect(native.required).toBe(false);
  expect(storedIds()).toEqual(['old-id']);
  expect(form.checkValidity()).toBe(true);
  expect(group.getByRole('checkbox').query()).toBeNull();

  await chooser.upload(pdf('exact.pdf', 2));
  await expect.element(alert).toBeEmptyDOMElement();
  expect(form.checkValidity()).toBe(true);
  expect(fileNames(form)).toEqual(['exact.pdf']);
  const extra = transfer(pdf('extra.pdf'));
  drag(area, 'drop', extra);
  await nextTick();
  expect(alert.element().textContent).toContain('2件まで');
  expect(alert.element().textContent).toContain('合計は3B以下');
  expect(native.validity.customError).toBe(true);
  expect(form.checkValidity()).toBe(false);
  expect(fileNames(form)).toEqual(['exact.pdf', 'extra.pdf']);
  await group.getByRole('button', { name: 'extra.pdfを解除' }).click();
  await expect.element(group.getByRole('button', { name: 'exact.pdfを解除' })).toHaveFocus();
  expect(form.checkValidity()).toBe(true);

  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await view.getByRole('button', { name: 'Reset' }).click();
  expect(fileNames(form)).toEqual(['exact.pdf']);
  expect(storedIds()).toEqual(['old-id']);
  await group.getByRole('button', { name: 'stored.pdfを解除' }).click();
  expect(storedIds()).toEqual([]);
  await view.getByRole('button', { name: 'Reset' }).click();
  await expect.element(group.getByRole('button', { name: 'stored.pdfを解除' })).toBeVisible();
  expect(storedIds()).toEqual(['old-id']);
  expect(fileNames(form)).toEqual([]);
});

test('FileUpload without a drop area replaces a single remote row and allows reselecting the exact file', async () => {
  const changes: { names: string[]; required: boolean; valueMissing: boolean }[] = [];
  const view = await render({
    render: () =>
      h('form', [
        h(FileUpload, {
          label: 'Replacement',
          name: 'documents',
          required: true,
          dropArea: 'none',
          maxFiles: 5,
          multiple: false,
          defaultExistingFiles: [
            { id: 'old-id', name: 'stored.pdf', size: 1, errors: ['Expired upload.'] },
          ],
          onFilesChange: (files: readonly File[]) =>
            changes.push({
              names: files.map(({ name }) => name),
              required: native.required,
              valueMissing: native.validity.valueMissing,
            }),
        }),
      ]),
  });
  const group = view.getByRole('group', { name: 'Replacement（必須）' });
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  const native = input(chooser.element());
  const form = formOwner(native);
  const stored = group.getByRole('button', { name: 'stored.pdfを解除' });
  await expect.element(stored).toHaveAccessibleDescription('＊Expired upload.');
  expect(form.checkValidity()).toBe(false);
  expect(native.multiple).toBe(false);
  expect(group.element().querySelector('fieldset > div:has(> div > p)')).toBeNull();
  expect(drag(group.element(), 'drop', transfer(pdf('ignored.pdf')))).toBe(true);
  expect(new FormData(form).getAll('documents')).toContain('old-id');

  const replacement = pdf('replacement.pdf');
  await chooser.upload(replacement);
  await expect.element(stored).not.toBeInTheDocument();
  expect(fileNames(form)).toEqual(['replacement.pdf']);
  expect(new FormData(form).getAll('documents')).not.toContain('old-id');
  expect(form.checkValidity()).toBe(true);
  await chooser.upload(replacement);
  await expect.element(group.getByRole('listitem')).toHaveLength(1);
  expect(native.value).toBe('');
  await group.getByRole('button', { name: 'replacement.pdfを解除' }).click();
  await expect.element(chooser).toHaveFocus();
  expect(changes).toEqual([
    { names: ['replacement.pdf'], required: false, valueMissing: false },
    { names: ['replacement.pdf'], required: false, valueMissing: false },
    { names: [], required: true, valueMissing: true },
  ]);
});

test('FileUpload emits only rendered changes with native validity and current FormData', async () => {
  const changes: { names: string[]; payload: string[]; customError: boolean; row: string }[] = [];
  let submissions = 0;
  const view = await render({
    render: () =>
      h(
        'form',
        {
          onSubmit: (event: Event) => {
            event.preventDefault();
            submissions++;
          },
        },
        [
          h(FileUpload, {
            label: 'Optional replacement',
            name: 'documents',
            accept: '.pdf',
            dropArea: 'local',
            defaultExistingFiles: [{ id: 'old-id', name: 'stored.pdf', size: 1 }],
            onFilesChange: (files: readonly File[]) => {
              changes.push({
                names: files.map(({ name }) => name),
                payload: new FormData(form)
                  .getAll('documents')
                  .map((value) => (typeof value === 'string' ? value : value.name)),
                customError: native.validity.customError,
                row: native.closest('fieldset')?.querySelector('li strong')?.textContent ?? '',
              });
              form.requestSubmit();
            },
          }),
        ],
      ),
  });
  const group = view.getByRole('group', { name: 'Optional replacement' });
  const native = input(group.getByRole('button', { name: /ファイルを選択/ }).element());
  const form = formOwner(native);
  const area = dropArea(group.element());

  expect(new FormData(form).getAll('documents')).toContain('old-id');
  const wrong = new File(['x'], 'wrong.txt', { type: 'text/plain' });
  expect(drag(area, 'drop', transfer(wrong))).toBe(false);
  expect(fileNames(form)).toEqual(['wrong.txt']);
  await expect
    .poll(() => changes)
    .toEqual([
      { names: ['wrong.txt'], payload: ['wrong.txt'], customError: true, row: 'wrong.txt' },
    ]);
  expect(submissions).toBe(0);

  expect(drag(area, 'drop', transfer(pdf('superseded.pdf')))).toBe(false);
  expect(drag(area, 'drop', transfer(pdf('current.pdf')))).toBe(false);
  await expect
    .poll(() => changes.slice(1))
    .toEqual([
      { names: ['current.pdf'], payload: ['current.pdf'], customError: false, row: 'current.pdf' },
    ]);
  expect(submissions).toBe(1);
});

test('FileUpload settles accepted and canceled resets before the next file selection', async () => {
  const changes: string[][] = [];
  const view = await render({
    render: () =>
      h('form', [
        h(FileUpload, {
          label: 'Attachments',
          name: 'documents',
          multiple: true,
          onFilesChange: (files: readonly File[]) => changes.push(files.map(({ name }) => name)),
        }),
      ]),
  });
  const group = view.getByRole('group', { name: 'Attachments' });
  const form = formOwner(input(group.getByRole('button', { name: /ファイルを選択/ }).element()));
  const area = dropArea(group.element());

  expect(drag(area, 'drop', transfer(pdf('before.pdf')))).toBe(false);
  await nextTick();
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  form.reset();
  await nextTick();
  expect(drag(area, 'drop', transfer(pdf('after-canceled.pdf')))).toBe(false);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(fileNames(form)).toEqual(['before.pdf', 'after-canceled.pdf']);
  await expect.element(group.getByRole('listitem')).toHaveLength(2);

  form.reset();
  // A later canceled reset must not hide the completed reset.
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  form.reset();
  await nextTick();
  expect(drag(area, 'drop', transfer(pdf('after-reset.pdf')))).toBe(false);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(fileNames(form)).toEqual(['after-reset.pdf']);
  await expect.element(group.getByRole('listitem')).toHaveLength(1);
  await expect.element(group.getByRole('button', { name: 'after-reset.pdfを解除' })).toBeVisible();
  expect(changes).toEqual([
    ['before.pdf'],
    ['before.pdf', 'after-canceled.pdf'],
    ['after-reset.pdf'],
  ]);

  expect(drag(area, 'drop', transfer(pdf('superseded-by-reset.pdf')))).toBe(false);
  form.reset();
  await expect.poll(() => changes.slice(3)).toEqual([[]]);
  expect(fileNames(form)).toEqual([]);

  expect(drag(area, 'drop', transfer(pdf('kept.pdf')))).toBe(false);
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  form.reset();
  await expect.poll(() => changes.slice(4)).toEqual([['kept.pdf']]);
  expect(fileNames(form)).toEqual(['kept.pdf']);
});

test('FileUpload removes a restored stored row before the native reset task settles', async () => {
  const view = await render({
    render: () =>
      h('form', [
        h(FileUpload, {
          label: 'Attachments',
          name: 'documents',
          multiple: true,
          defaultExistingFiles: [{ id: 'old-id', name: 'stored.pdf', size: 1 }],
        }),
      ]),
  });
  const group = view.getByRole('group', { name: 'Attachments' });
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  const form = formOwner(input(chooser.element()));
  await chooser.upload(pdf('before.pdf'));
  const remove = group.getByRole('button', { name: 'stored.pdfを解除' }).element();
  if (!(remove instanceof HTMLButtonElement)) throw new Error('Expected a native remove button');

  form.reset();
  await nextTick();
  remove.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(fileNames(form)).toEqual([]);
  expect(new FormData(form).getAll('documents')).not.toContain('old-id');
  await expect.element(group.getByRole('listitem')).not.toBeInTheDocument();
  await expect.element(chooser).toHaveFocus();
});

test('FileUpload keeps the window drop overlay on a canceled reset and releases it on an accepted reset', async () => {
  const view = await render({
    render: () => h('form', [h(FileUpload, { label: 'Attachments', name: 'documents' })]),
  });
  const group = view.getByRole('group', { name: 'Attachments' });
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  const toggle = group.getByRole('checkbox');
  const form = formOwner(input(chooser.element()));
  await chooser.upload(pdf('selected.pdf'));
  await toggle.click();
  const drop = transfer(pdf('outside.pdf'));
  expect(drag(document.body, 'dragenter', drop)).toBe(false);
  await expect.poll(() => document.body.querySelector(overlaySelector)).not.toBeNull();

  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  form.reset();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(document.body.querySelector(overlaySelector)).not.toBeNull();
  await expect.element(toggle).toBeChecked();
  expect(fileNames(form)).toEqual(['selected.pdf']);

  form.reset();
  await expect.poll(() => document.body.querySelector(overlaySelector)).toBeNull();
  await expect.element(toggle).not.toBeChecked();
  expect(drag(document.body, 'drop', drop)).toBe(true);
  expect(fileNames(form)).toEqual([]);
});

test('FileUpload follows its current form owner when Teleport moves the same native chooser', async () => {
  const destination = shallowRef('#file-upload-first-form');
  const view = await render({
    render: () =>
      h('div', [
        h('form', { id: 'file-upload-first-form' }),
        h('form', { id: 'file-upload-second-form' }),
        h(Teleport, { to: destination.value, defer: true }, [
          h(FileUpload, {
            label: 'Attachments',
            name: 'documents',
            defaultExistingFiles: [{ id: 'old-id', name: 'stored.pdf', size: 1 }],
          }),
        ]),
      ]),
  });
  const group = view.getByRole('group', { name: 'Attachments' });
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  const native = input(chooser.element());
  const firstForm = formOwner(native);
  expect(firstForm.id).toBe('file-upload-first-form');
  await chooser.upload(pdf('moved.pdf'));
  destination.value = '#file-upload-second-form';
  await nextTick();
  expect(chooser.element()).toBe(native);
  const secondForm = formOwner(native);
  expect(secondForm.id).toBe('file-upload-second-form');
  expect(fileNames(firstForm)).toEqual([]);

  firstForm.reset();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(fileNames(secondForm)).toEqual(['moved.pdf']);
  await expect.element(group.getByRole('button', { name: 'moved.pdfを解除' })).toBeVisible();

  secondForm.reset();
  await expect.element(group.getByRole('button', { name: 'stored.pdfを解除' })).toBeVisible();
  expect(fileNames(secondForm)).toEqual([]);
  expect(new FormData(secondForm).getAll('documents')).toContain('old-id');
});

test('FileUpload releases window opt-in on KeepAlive deactivation without losing cached rows', async () => {
  const active = shallowRef(true);
  const OtherView = { render: () => h('h1', 'Another view') };
  const view = await render({
    render: () =>
      h(
        KeepAlive,
        { max: 2 },
        {
          default: () =>
            active.value ? h(FileUpload, { label: 'Cached attachments' }) : h(OtherView),
        },
      ),
  });
  const group = view.getByRole('group', { name: 'Cached attachments' });
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  const native = chooser.element();
  const toggle = group.getByRole('checkbox');
  await chooser.upload(pdf('retained.pdf'));
  await toggle.click();
  const dropped = transfer(pdf('inactive.pdf'));
  expect(drag(document.body, 'dragenter', dropped)).toBe(false);
  await expect.poll(() => document.body.querySelector(overlaySelector)).not.toBeNull();

  active.value = false;
  await nextTick();
  expect(drag(view.getByRole('heading', { name: 'Another view' }).element(), 'drop', dropped)).toBe(
    true,
  );
  expect(document.body.querySelector(overlaySelector)).toBeNull();

  active.value = true;
  await nextTick();
  expect(chooser.element()).toBe(native);
  await expect.element(toggle).not.toBeChecked();
  await expect.element(group.getByRole('button', { name: 'retained.pdfを解除' })).toBeVisible();
  await expect.element(group.getByRole('listitem')).toHaveLength(1);
});

test('FileUpload window opt-in is exclusive per owner document and leaves text drops untouched', async () => {
  const view = await render({
    render: () =>
      h('div', [
        h('h1', 'Outside the drop areas'),
        h(FileUpload, { label: 'Primary documents' }),
        h(FileUpload, { label: 'Secondary documents' }),
      ]),
  });
  const first = view.getByRole('group', { name: 'Primary documents' });
  const second = view.getByRole('group', { name: 'Secondary documents' });
  const outside = view.getByRole('heading').element();
  const firstToggle = first.getByRole('checkbox');
  const secondToggle = second.getByRole('checkbox');
  const dropped = transfer(pdf('window.pdf'));
  const text = new DataTransfer();
  text.setData('text/plain', 'not an attachment');

  expect(drag(outside, 'drop', dropped)).toBe(true);
  await firstToggle.click();
  expect(drag(outside, 'dragenter', dropped)).toBe(false);
  await expect.poll(() => document.body.querySelector(overlaySelector)).not.toBeNull();
  input(secondToggle.element()).focus();
  await userEvent.keyboard('{Space}');
  await expect.element(firstToggle).not.toBeChecked();
  await expect.element(secondToggle).toBeChecked();
  expect(document.body.querySelector(overlaySelector)).toBeNull();
  expect(drag(outside, 'dragover', text)).toBe(true);
  expect(drag(outside, 'drop', text)).toBe(true);

  const iframe = document.createElement('iframe');
  document.body.append(iframe);
  const frame = iframe.contentDocument;
  if (!frame) throw new Error('Expected an iframe document');
  const frameMount = frame.createElement('div');
  frame.body.append(frameMount);
  const app = createApp(FileUpload, { label: 'Frame documents' });
  app.mount(frameMount);
  try {
    await nextTick();
    const frameToggle = frame.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (!frameToggle) throw new Error('Expected a frame opt-in');
    frameToggle.click();
    await nextTick();
    expect(frameToggle.checked).toBe(true);
    await expect.element(secondToggle).toBeChecked();
    const frameFiles = transfer(pdf('frame.pdf'));
    expect(drag(frame.body, 'dragenter', frameFiles)).toBe(false);
    await nextTick();
    expect(frame.body.querySelector(overlaySelector)).not.toBeNull();
    expect(document.body.querySelector(overlaySelector)).toBeNull();
    expect(drag(frame.body, 'drop', frameFiles)).toBe(false);
    await nextTick();
    expect(frameMount.querySelector('li')?.textContent).toContain('frame.pdf');
    expect(frame.body.querySelector(overlaySelector)).toBeNull();
    await expect.element(second.getByRole('listitem')).not.toBeInTheDocument();
  } finally {
    app.unmount();
    expect(drag(frame.body, 'drop', dropped)).toBe(true);
    iframe.remove();
  }

  expect(drag(dropArea(first.element()), 'dragenter', dropped)).toBe(false);
  await expect.element(second.getByText('ここにドロップできます。')).toBeInTheDocument();
  const overlay = document.body.querySelector(overlaySelector);
  if (!overlay) throw new Error('Expected a body-level overlay');
  expect(overlay.getAttribute('aria-hidden')).toBe('true');
  expect(drag(overlay, 'drop', dropped)).toBe(false);
  await expect.element(first.getByRole('listitem')).not.toBeInTheDocument();
  await expect.element(second.getByRole('button', { name: 'window.pdfを解除' })).toBeVisible();
  expect(document.body.querySelector(overlaySelector)).toBeNull();
  await secondToggle.click();
  expect(drag(outside, 'drop', dropped)).toBe(true);
  await secondToggle.click();
  expect(drag(outside, 'dragenter', dropped)).toBe(false);
  await view.unmount();
  expect(document.body.querySelector(overlaySelector)).toBeNull();
  expect(drag(outside, 'drop', dropped)).toBe(true);
  expect(drag(document.body, 'drop', dropped)).toBe(true);
});

test('FileUpload guards a late chooser change and drops when disabled by its own or an ancestor fieldset', async () => {
  const ancestorDisabled = shallowRef(true);
  const disabled = shallowRef(false);
  const changes: (readonly File[])[] = [];
  const view = await render({
    render: () =>
      h('form', [
        h('fieldset', { disabled: ancestorDisabled.value }, [
          h(FileUpload, {
            label: 'Attachments',
            name: 'documents',
            disabled: disabled.value,
            onFilesChange: (files: readonly File[]) => changes.push(files),
          }),
        ]),
      ]),
  });
  const group = view.getByRole('group', { name: 'Attachments' });
  const area = dropArea(group.element());
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  const toggle = group.getByRole('checkbox');
  const native = input(chooser.element());
  const form = formOwner(native);
  const dropped = transfer(pdf('blocked.pdf'));
  expect(native.disabled).toBe(false);
  await expect.element(chooser).toBeDisabled();
  expect(drag(area, 'dragenter', dropped)).toBe(false);
  expect(area.hasAttribute('data-dragover')).toBe(false);
  expect(drag(area, 'drop', dropped)).toBe(false);
  native.files = transfer(pdf('late.pdf')).files;
  native.dispatchEvent(new Event('change', { bubbles: true }));
  expect(native.files.length).toBe(0);
  expect(changes).toEqual([]);

  ancestorDisabled.value = false;
  await expect.element(chooser).toBeEnabled();
  await toggle.click();
  expect(drag(form, 'dragenter', dropped)).toBe(false);
  await expect.element(group.getByText('ここにドロップできます。')).toBeInTheDocument();
  window.dispatchEvent(new Event('blur'));
  await expect.element(group.getByText('ここにドロップできます。')).not.toBeInTheDocument();
  expect(document.body.querySelector(overlaySelector)).toBeNull();

  ancestorDisabled.value = true;
  await expect.element(chooser).toBeDisabled();
  expect(drag(form, 'drop', dropped)).toBe(true);
  ancestorDisabled.value = false;
  await expect.element(toggle).toBeEnabled();
  disabled.value = true;
  await expect.element(toggle).not.toBeChecked();
  await expect.element(chooser).toBeDisabled();
  expect(drag(area, 'drop', dropped)).toBe(true);
  expect(drag(form, 'drop', dropped)).toBe(true);
  disabled.value = false;
  await expect.element(chooser).toBeEnabled();
  expect(fileNames(form)).toEqual([]);
  expect(changes).toEqual([]);
  expect(drag(area, 'drop', dropped)).toBe(false);
  await expect.element(group.getByRole('button', { name: 'blocked.pdfを解除' })).toBeVisible();
  expect(fileNames(form)).toEqual(['blocked.pdf']);
});
