export interface ExistingUpload {
  id: string;
  name: string;
  size: number;
  errors?: readonly string[];
}

export type UploadRow =
  | { key: string; source: 'stored'; file: ExistingUpload }
  | { key: string; source: 'local'; file: File };

export interface FileLimits {
  accept?: string;
  maxFiles?: number;
  maxFileBytes?: number;
  maxTotalBytes?: number;
}

export function storedRows(files: readonly ExistingUpload[]): UploadRow[] {
  return files.map((file, index) => ({ key: `stored-${index}`, source: 'stored', file }));
}

export function selectFiles(
  rows: readonly UploadRow[],
  incoming: ArrayLike<File>,
  multiple: boolean,
  serial: number,
) {
  const files = Array.from(incoming).slice(0, multiple ? incoming.length : 1);
  const added = files.map((file, index): UploadRow => ({
    key: `local-${serial + index + 1}`,
    source: 'local',
    file,
  }));
  return { rows: multiple ? [...rows, ...added] : added, serial: serial + added.length };
}

export function localFiles(rows: readonly UploadRow[]) {
  return rows.flatMap((row) => (row.source === 'local' ? [row.file] : []));
}

const units = ['B', 'KB', 'MB', 'GB'] as const;
export function formatBytes(bytes: number) {
  let exponent = Math.min(
    units.length - 1,
    Math.floor(Math.log(Math.max(1, bytes)) / Math.log(1024)),
  );
  // Two decimals can round 1,023.999KB up to "1,024KB", which the next unit shows as 1MB.
  if (exponent < units.length - 1 && Math.round((bytes / 1024 ** exponent) * 100) >= 1024 * 100)
    exponent += 1;
  return `${(bytes / 1024 ** exponent).toLocaleString('ja-JP', { maximumFractionDigits: 2 })}${units[exponent]}`;
}

export function defaultUploadMultiple(maxFiles?: number) {
  return maxFiles !== undefined && maxFiles > 1;
}

export function fileSizeLabel(bytes: number) {
  return `${formatBytes(bytes)}（${bytes.toLocaleString('ja-JP')}バイト）`;
}

export function uploadSelectionSummary(count: number, total: number) {
  return count ? `選択中：${count}個、${fileSizeLabel(total)}` : '';
}

export function validateFiles(
  rows: readonly UploadRow[],
  { accept, maxFiles, maxFileBytes, maxTotalBytes }: FileLimits,
) {
  const tokens =
    accept
      ?.toLowerCase()
      .split(',')
      .map((token) => token.trim())
      .filter(Boolean) ?? [];
  const entries = rows.map((row) => {
    if (row.source === 'stored') return { ...row, errors: row.file.errors ?? [] };
    const { name, type, size } = row.file;
    const errors: string[] = [];
    if (
      tokens.length &&
      !tokens.some((token) =>
        token.startsWith('.')
          ? name.toLowerCase().endsWith(token)
          : token.endsWith('/*')
            ? type.toLowerCase().startsWith(token.slice(0, -1))
            : type.toLowerCase() === token,
      )
    ) {
      errors.push('指定のファイル形式を選択してください。');
    }
    if (maxFileBytes !== undefined && size > maxFileBytes)
      errors.push(`ファイルサイズは${formatBytes(maxFileBytes)}以下にしてください。`);
    return { ...row, errors };
  });
  const total = rows.reduce((sum, { file }) => sum + file.size, 0);
  const errors: string[] = [];
  if (entries.some((entry) => entry.errors.length))
    errors.push('選択したファイルにエラーがあります。該当ファイルを確認してください。');
  if (maxFiles !== undefined && rows.length > maxFiles)
    errors.push(`選択できるファイル数は${maxFiles}件までです（現在${rows.length}件）。`);
  if (maxTotalBytes !== undefined && total > maxTotalBytes)
    errors.push(
      `ファイルサイズの合計は${formatBytes(maxTotalBytes)}以下にしてください（現在${total.toLocaleString('ja-JP')}バイト）。`,
    );
  return { entries, errors, total };
}
