import { localFiles, type UploadRow } from '@dads-ui/core/file-upload.model';

export function syncFiles(input: HTMLInputElement, rows: readonly UploadRow[]) {
  const transfer = new DataTransfer();
  const files = localFiles(rows);
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
  return files;
}
