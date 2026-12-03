import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { FileUpload } from '@dads-ui/react/file-upload';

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
