import { useState } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { FileUpload } from '@dads-ui/react/file-upload';
import FileUploadExample from '../../apps/docs/src/examples/react/file-upload';
import FileUploadFixture from '../fixtures/browser/file-upload.fixture';
import FormValidityFixture from '../fixtures/browser/form-validity-fixture';

const mib = 1024 ** 2;
const pdf = (name: string, size = 1) =>
  new File([new Uint8Array(size)], name, { type: 'application/pdf' });

function makeTransfer(files: readonly File[]) {
  const data = new DataTransfer();
  for (const file of files) data.items.add(file);
  return data;
}

function dispatchDrag(target: EventTarget, type: string, dataTransfer: DataTransfer) {
  return target.dispatchEvent(
    new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }),
  );
}

function dropFiles(target: EventTarget, files: readonly File[]) {
  const dataTransfer = makeTransfer(files);
  for (const type of ['dragenter', 'dragover', 'drop']) dispatchDrag(target, type, dataTransfer);
}

function nativeForm(element: Element | null) {
  if (!(element instanceof HTMLFormElement)) throw new Error('Expected a form');
  return element;
}

function focusElement(element: Element) {
  if (!(element instanceof HTMLElement)) throw new Error('Expected HTMLElement');
  element.focus();
}

test('FileUpload keeps a nested drag active, expires it, and writes and focuses the native form controls on drop', async () => {
  const changes: (readonly File[])[] = [];
  const screen = await render(
    <form>
      <FileUpload
        label="Documents"
        name="documents"
        onFilesChange={(files) => changes.push(files)}
      />
    </form>,
  );
  const chooser = screen.getByRole('button', { name: /ファイルを選択/ });
  const native = chooser.element();
  if (!(native instanceof HTMLInputElement) || !native.form)
    throw Error('Expected a native chooser with a form owner');
  const form = native.form;
  const area = screen.container.querySelector('fieldset > div:has(> div > p)');
  if (!area) throw Error('Expected a local drop area');
  const active = screen.getByText('ここにドロップできます。', { exact: true });
  const outside = screen.getByText('ドロップエリア外。', { exact: true });
  const file = new File(['attachment'], 'report.pdf', { type: 'application/pdf' });
  const transfer = new DataTransfer();
  transfer.items.add(file);
  function drag(target: EventTarget, type: string) {
    return target.dispatchEvent(
      new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  }

  expect(drag(area, 'dragenter')).toBe(false);
  expect(drag(native, 'dragenter')).toBe(false);
  drag(native, 'dragleave');
  await expect.element(active).toBeInTheDocument();
  await expect.poll(() => outside.query(), { timeout: 2500 }).not.toBeNull();
  expect(area.hasAttribute('data-dragover')).toBe(false);

  expect(drag(area, 'dragover')).toBe(false);
  await expect.element(active).toBeInTheDocument();
  window.dispatchEvent(new Event('dragend'));
  await expect.element(active).not.toBeInTheDocument();
  await expect.element(outside).not.toBeInTheDocument();

  expect(drag(area, 'drop')).toBe(false);
  await expect.element(chooser).toHaveFocus();
  const payload = new FormData(form).get('documents');
  expect(payload).toBeInstanceOf(File);
  expect(payload instanceof File && payload.name).toBe('report.pdf');
  expect(changes.map((files) => files.map(({ name }) => name))).toEqual([['report.pdf']]);
});

test('a keyboard chooser and local drop retain good and invalid rows, focus and native submission', async () => {
  const screen = await render(<FileUploadExample />);
  const chooser = screen.getByRole('button', { name: '添付資料 ファイルを選択', exact: true });
  const zone = screen.container.querySelector('fieldset > div:has(> div > p)');
  if (!zone) throw new Error('Expected local drop zone');
  const preview = screen.getByRole('button', { name: '添付内容を確認' });
  expect(getComputedStyle(zone).padding).toBe('32px');
  expect(getComputedStyle(zone).borderRadius).toBe('8px');

  focusElement(chooser.element());
  const clicks: boolean[] = [];
  chooser
    .element()
    .addEventListener('click', (event) => clicks.push(event.isTrusted), { once: true });
  await userEvent.keyboard(' ');
  expect(clicks).toEqual([true]);
  await chooser.upload(new File(['1'], 'one.pdf', { type: 'application/pdf' }));
  await expect
    .poll(() => screen.getByRole('status').element().textContent)
    .toContain('選択中：1個');

  const dataTransfer = makeTransfer([
    pdf('two.pdf'),
    new File(['x'], 'wrong.txt', { type: 'text/plain' }),
    pdf('big.pdf', 5 * mib + 1),
  ]);
  dispatchDrag(zone, 'dragenter', dataTransfer);
  await expect.poll(() => getComputedStyle(zone).outlineWidth).toBe('4px');
  await expect.element(screen.getByText('ここにドロップできます。')).toBeInTheDocument();
  dispatchDrag(zone, 'drop', dataTransfer);

  const row = (filename: string) => {
    const item = screen
      .getByRole('button', { name: `${filename}を解除`, exact: true })
      .element()
      .closest('li');
    if (!item) throw new Error(`Expected row for ${filename}`);
    return item;
  };
  const removeButton = (filename: string) =>
    screen.getByRole('button', { name: `${filename}を解除`, exact: true });
  await expect
    .poll(() => screen.getByRole('status').element().textContent)
    .toContain('選択中：4個');
  expect(row('two.pdf').hasAttribute('data-error')).toBe(false);
  expect(row('wrong.txt').textContent).toContain('指定のファイル形式');
  expect(row('big.pdf').textContent).toContain('ファイルサイズは5MB以下');
  await expect.element(chooser).toHaveAttribute('aria-invalid', 'true');

  await preview.click();
  await expect.element(chooser).toHaveFocus();
  await expect.element(screen.getByText(/確認結果：/)).not.toBeInTheDocument();

  focusElement(removeButton('wrong.txt').element());
  await userEvent.keyboard('{Enter}');
  await expect.element(removeButton('big.pdf')).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect.element(removeButton('two.pdf')).toHaveFocus();
  await expect.element(screen.getByRole('alert')).toBeEmptyDOMElement();
  await expect.element(chooser).not.toHaveAttribute('aria-invalid');
  await preview.click();
  await expect.element(screen.getByText('確認結果：one.pdf、two.pdf')).toBeVisible();

  focusElement(removeButton('one.pdf').element());
  await userEvent.keyboard('{Enter}');
  await expect.element(removeButton('two.pdf')).toHaveFocus();
  await preview.click();
  await expect.element(screen.getByText('確認結果：two.pdf')).toBeVisible();

  focusElement(removeButton('two.pdf').element());
  await userEvent.keyboard('{Enter}');
  await expect.element(chooser).toHaveFocus();
});

test('limits are inclusive, apply across batches and recover after the offending extra file is removed', async () => {
  const screen = await render(<FileUploadExample />);
  const area = screen.container.querySelector('fieldset > div:has(> div > p)');
  if (!area) throw new Error('Expected local drop area');
  const form = nativeForm(screen.container.querySelector('form'));
  const alert = screen.getByRole('alert');
  dropFiles(area, [
    pdf('1.pdf', 3 * mib),
    pdf('2.pdf', 3 * mib),
    pdf('3.pdf', 2 * mib),
    pdf('4.pdf', mib),
    pdf('5.pdf', mib),
  ]);
  await expect.element(alert).toBeEmptyDOMElement();
  expect(form.checkValidity()).toBe(true);
  dropFiles(area, [pdf('extra.pdf')]);
  await expect.poll(() => alert.element().textContent).toContain('5件まで');
  expect(alert.element().textContent).toContain('合計は10MB以下');
  expect(form.checkValidity()).toBe(false);
  focusElement(screen.getByRole('button', { name: 'extra.pdfを解除' }).element());
  await userEvent.keyboard('{Enter}');
  await expect.element(alert).toBeEmptyDOMElement();
  expect(form.checkValidity()).toBe(true);
  focusElement(screen.getByRole('button', { name: '添付内容を確認' }).element());
  await userEvent.keyboard('{Enter}');
  await expect
    .element(screen.getByText('確認結果：1.pdf、2.pdf、3.pdf、4.pdf、5.pdf'))
    .toBeVisible();
});

test('whole-window drops are opt-in and exclusive, without intercepting text or drops after uncheck', async () => {
  const screen = await render(
    <>
      <h1>ファイルアップロード</h1>
      <FileUploadFixture />
    </>,
  );
  const first = screen.getByRole('group', { name: '主資料' });
  const second = screen.getByRole('group', { name: '補足資料' });
  const outside = screen.getByRole('heading', { level: 1 }).element();
  const findOverlay = () =>
    document.querySelector('div[aria-hidden="true"]:has(> div > span + span)');
  dropFiles(outside, [pdf('ignored.pdf')]);
  expect(first.getByRole('listitem').elements()).toHaveLength(0);
  focusElement(first.getByRole('checkbox').element());
  await userEvent.keyboard(' ');
  focusElement(second.getByRole('checkbox').element());
  await userEvent.keyboard(' ');
  await expect.element(first.getByRole('checkbox')).not.toBeChecked();
  await expect.element(second.getByRole('checkbox')).toBeChecked();

  const textData = new DataTransfer();
  textData.setData('text/plain', 'no file');
  const textIgnored = outside.dispatchEvent(
    new DragEvent('drop', { cancelable: true, bubbles: true, dataTransfer: textData }),
  );
  expect(textIgnored).toBe(true);

  const dataTransfer = makeTransfer([pdf('outside.pdf')]);
  dispatchDrag(outside, 'dragenter', dataTransfer);
  await expect.poll(() => findOverlay()).not.toBeNull();
  const overlay = findOverlay();
  if (!overlay) throw new Error('Expected overlay');
  expect(overlay).toBeVisible();
  dispatchDrag(overlay, 'drop', dataTransfer);
  await expect.poll(() => findOverlay()).toBeNull();
  expect(first.getByRole('listitem').elements()).toHaveLength(0);
  await expect.element(second.getByRole('button', { name: 'outside.pdfを解除' })).toBeVisible();

  focusElement(second.getByRole('checkbox').element());
  await userEvent.keyboard(' ');
  dropFiles(outside, [pdf('still-ignored.pdf')]);
  expect(second.getByRole('listitem').elements()).toHaveLength(1);
});

test('without a drop zone a required single attachment can replace a stored ID and reset the form', async () => {
  const screen = await render(<FileUploadFixture />);
  const group = screen.getByRole('group', { name: '差し替え書類（必須）' });
  const form = nativeForm(group.element().closest('form'));
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  await expect.element(group.getByRole('button', { name: 'stored.pdfを解除' })).toBeVisible();
  expect(group.getByRole('checkbox').elements()).toHaveLength(0);
  expect(group.element().querySelectorAll('fieldset > div:has(> div > p)')).toHaveLength(0);
  const existing = () => new FormData(form).getAll('stored-id');
  expect(existing()).toEqual(['old-id']);
  focusElement(group.getByRole('button', { name: 'stored.pdfを解除' }).element());
  await userEvent.keyboard('{Enter}');
  await expect.element(chooser).toHaveFocus();
  await expect.element(chooser).toHaveAttribute('required');
  expect(form.checkValidity()).toBe(false);
  await chooser.upload(new File(['data'], 'new.pdf', { type: 'application/pdf' }));
  await expect.element(group.getByRole('button', { name: 'new.pdfを解除' })).toBeVisible();
  expect(form.checkValidity()).toBe(true);
  expect(existing()).toEqual([]);
  focusElement(screen.getByRole('button', { name: '差し替えを取り消す' }).element());
  await userEvent.keyboard('{Enter}');
  await expect.element(group.getByRole('button', { name: 'stored.pdfを解除' })).toBeVisible();
  expect(existing()).toEqual(['old-id']);
});

test('ancestor fieldset blocks drops and chooser changes without retaining files', async () => {
  const screen = await render(<FormValidityFixture />);
  const chooser = screen.getByRole('button', { name: '添付資料 ファイルを選択' });
  await expect.element(chooser).toBeDisabled();
  const zone = screen.container.querySelector('fieldset > div:has(> div > p)');
  if (!zone) throw new Error('Expected local drop zone');
  const dataTransfer = makeTransfer([pdf('blocked.pdf')]);
  dispatchDrag(zone, 'dragenter', dataTransfer);
  expect(zone.hasAttribute('data-dragover')).toBe(false);
  dispatchDrag(zone, 'drop', dataTransfer);

  // A chooser opened before disabling the fieldset may deliver a late change.
  const native = chooser.element();
  if (!(native instanceof HTMLInputElement)) throw new Error('Expected native file input');
  native.files = makeTransfer([new File(['text'], 'late.pdf', { type: 'application/pdf' })]).files;
  native.dispatchEvent(new Event('change', { bubbles: true }));

  const fieldset = screen.container.querySelector('fieldset[disabled]');
  if (!fieldset) throw new Error('Expected disabled fieldset');
  fieldset.removeAttribute('disabled');
  await expect.element(chooser).toBeEnabled();
  await expect.element(screen.getByText('添付の変更：0回')).toBeVisible();
  await expect.element(screen.getByText('ファイルが選択されていません。')).toBeVisible();
  const form = nativeForm(screen.container.querySelector('form'));
  expect(
    new FormData(form).getAll('documents').filter((value) => value instanceof File && value.name),
  ).toEqual([]);
});

test('a reset the app cancels in its own onReset keeps the chosen files', async () => {
  const screen = await render(
    <form onReset={(event) => event.preventDefault()}>
      <FileUpload label="添付" name="attachment" dropArea="none" />
      <button type="reset">取り消す</button>
    </form>,
  );
  const group = screen.getByRole('group', { name: '添付' });
  await group
    .getByRole('button', { name: /ファイルを選択/ })
    .upload(new File(['data'], 'kept.pdf', { type: 'application/pdf' }));
  await expect.element(group.getByRole('button', { name: 'kept.pdfを解除' })).toBeVisible();
  // A real click makes a trusted reset, which runs microtasks between its listeners.
  await screen.getByRole('button', { name: '取り消す' }).click();
  await new Promise((resolve) => setTimeout(resolve, 50));
  await expect.element(group.getByRole('button', { name: 'kept.pdfを解除' })).toBeVisible();
});

test('an accepted reset clears the files even when a later reset in the same task is canceled', async () => {
  const screen = await render(
    <form>
      <FileUpload label="添付" name="attachment" dropArea="none" />
    </form>,
  );
  const group = screen.getByRole('group', { name: '添付' });
  await group
    .getByRole('button', { name: /ファイルを選択/ })
    .upload(new File(['data'], 'old.pdf', { type: 'application/pdf' }));
  await expect.element(group.getByRole('button', { name: 'old.pdfを解除' })).toBeVisible();
  const form = screen.container.querySelector('form');
  if (!form) throw new Error('Expected a form');
  let resets = 0;
  form.addEventListener('reset', (event) => {
    if (++resets === 2) event.preventDefault();
  });
  form.reset();
  form.dispatchEvent(new Event('reset', { cancelable: true }));
  await expect
    .poll(() => group.getByRole('button', { name: 'old.pdfを解除' }).elements())
    .toEqual([]);
});

test('an accepted reset clears the files when the app re-renders in its onReset', async () => {
  function App() {
    const [resets, setResets] = useState(0);
    return (
      <form onReset={() => setResets(resets + 1)}>
        <FileUpload label="添付" name="attachment" dropArea="none" onFilesChange={() => {}} />
        <button type="reset">リセット（{resets}）</button>
      </form>
    );
  }
  const screen = await render(<App />);
  const group = screen.getByRole('group', { name: '添付' });
  await group
    .getByRole('button', { name: /ファイルを選択/ })
    .upload(new File(['data'], 'old.pdf', { type: 'application/pdf' }));
  await expect.element(group.getByRole('button', { name: 'old.pdfを解除' })).toBeVisible();
  await screen.getByRole('button', { name: /リセット/ }).click();
  await expect.element(screen.getByRole('button', { name: 'リセット（1）' })).toBeVisible();
  await expect
    .poll(() => group.getByRole('button', { name: 'old.pdfを解除' }).elements())
    .toEqual([]);
});
