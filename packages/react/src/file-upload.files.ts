import type { UploadRow } from '@dads-ui/core/file-upload.model';

export function syncFiles(input: HTMLInputElement, rows: readonly UploadRow[]) {
  const transfer = new DataTransfer();
  const files = rows.flatMap((row) => (row.source === 'local' ? [row.file] : []));
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
  return files;
}
