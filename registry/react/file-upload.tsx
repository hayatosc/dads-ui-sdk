'use client';

import { cn } from 'cn';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, buttonClasses } from './button';
import { Checkbox } from './checkbox';
import { type DropArea, useFileDrop } from './file-upload.drop';
import { type ExistingUpload, type FileLimits, type UploadRow, formatBytes, storedRows, syncFiles, validateFiles } from './file-upload.model';
import './dads-theme.css';

const styles = {
  root: [
    'dads-file-upload',
    'block border-0 p-0 min-w-0 text-dads-gray-800',
    'font-dads text-base font-normal leading-[1.7] tracking-[.02em] wrap-anywhere',
    '[&_legend]:font-bold',
    '[&_p]:m-0',
    String.raw`[&[data-has-error]_:is(.dads-file-upload\_\_drop-area,.dads-button[data-type=outline])]:border-dads-error-1`,
  ].join(' '),
  dropArea: [
    'dads-file-upload__drop-area',
    'mt-2 border border-solid border-dads-gray-536 rounded-lg',
    'bg-dads-gray-50 p-8',
    'data-dragover:bg-dads-green-50',
    'data-dragover:[outline:4px_solid_var(--color-semantic-success-1)] data-dragover:-outline-offset-4',
  ].join(' '),
  picker: 'dads-file-upload__picker mt-2',
  buttonArea: 'dads-file-upload__button-area flex flex-wrap items-center gap-y-2 gap-x-4 [&_p]:flex-[1_1_12em]',
  choose: [
    'dads-file-upload__choose',
    'relative',
    '[&_input]:absolute [&_input]:inset-0 [&_input]:w-full [&_input]:h-full [&_input]:opacity-0',
    '[&_input]:cursor-pointer',
    '[&:has(:focus-visible)]:[outline:4px_solid_var(--color-neutral-black)]',
    '[&:has(:focus-visible)]:outline-offset-2',
    '[&:has(:focus-visible)]:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
    '[&:has(:disabled)]:border-dads-gray-420',
    '[&:has(:disabled)]:text-dads-gray-600',
    '[&_:disabled]:cursor-not-allowed',
  ].join(' '),
  selectSummary: [
    'dads-file-upload__select-summary',
    '[.dads-file-upload_&:not(:empty)]:mt-2 [.dads-file-upload_&:not(:empty)]:mb-0',
    '[.dads-file-upload_&:not(:empty)]:mx-0',
  ].join(' '),
  errorMessages: 'dads-file-upload__error-messages mt-2 mb-0 mx-0 p-0 list-none text-dads-error-2',
  expandDropArea: 'dads-file-upload__expand-drop-area mt-12 -mb-4 -ml-1 mr-0',
  emptyMessage: [
    'dads-file-upload__empty-message',
    '[.dads-file-upload_&]:mt-4 [.dads-file-upload_&]:mb-0 [.dads-file-upload_&]:mx-0',
  ].join(' '),
  fileList: 'dads-file-upload__file-list mt-4 mb-0 mx-0 p-0 list-none [counter-reset:dads-upload-file]',
  fileItem: [
    'dads-file-upload__file-item',
    'flex items-baseline [counter-increment:dads-upload-file]',
    String.raw`[.dads-file-upload\_\_file-item+&]:mt-1`,
  ].join(' '),
  removeButton: [
    'dads-file-upload__remove-button',
    '[&.dads-button[data-size=xs]]:flex-none [&.dads-button[data-size=xs]]:min-w-12',
    '[&.dads-button[data-size=xs]]:min-h-7.5 [&.dads-button[data-size=xs]]:text-base',
  ].join(' '),
  fileMarker: [
    'dads-file-upload__file-marker',
    'flex-none w-8',
    `before:content-[counter(dads-upload-file)_'.']`,
    '[.dads-file-upload[data-multiple=false]_&]:grid [.dads-file-upload[data-multiple=false]_&]:self-start',
    '[.dads-file-upload[data-multiple=false]_&]:place-items-center',
    '[.dads-file-upload[data-multiple=false]_&]:w-6 [.dads-file-upload[data-multiple=false]_&]:h-7.5',
    `[.dads-file-upload[data-multiple=false]_&::before]:content-['']`,
    '[.dads-file-upload[data-multiple=false]_&::before]:w-1.5',
    '[.dads-file-upload[data-multiple=false]_&::before]:h-1.5',
    '[.dads-file-upload[data-multiple=false]_&::before]:rounded-full',
    '[.dads-file-upload[data-multiple=false]_&::before]:bg-current',
    'forced-colors:[.dads-file-upload[data-multiple=false]_&::before]:bg-[CanvasText]',
  ].join(' '),
  fileInfo: [
    'dads-file-upload__file-info',
    'flex-1 min-w-0',
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:[border-left:4px_solid_var(--color-semantic-error-1)]`,
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:pl-2`,
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:text-dads-error-1`,
  ].join(' '),
  fileName: 'dads-file-upload__file-name mr-4',
  fileMeta: [
    'dads-file-upload__file-meta',
    'text-dads-gray-600',
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:text-inherit`,
  ].join(' '),
  viewportOverlay: [
    'dads-file-upload__viewport-overlay',
    'fixed inset-0 z-9999 border-4 border-solid border-dads-success-1',
    'bg-dads-green-50 text-dads-gray-800',
    'font-dads',
  ].join(' '),
  viewportOverlayMessage: [
    'dads-file-upload__viewport-overlay-message',
    'flex items-center justify-center flex-wrap content-center size-full p-[calc(8_*_var(--dads-space)_-_4px)]',
    'text-[clamp(1.125rem,.75rem_+_1.875vw,3rem)] font-bold pointer-events-none',
  ].join(' '),
};

export type { ExistingUpload } from './file-upload.model';
export interface FileUploadProps extends FileLimits {
  label: string;
  description?: string;
  name?: string;
  multiple?: boolean;
  required?: boolean;
  disabled?: boolean;
  dropArea?: DropArea;
  defaultExistingFiles?: readonly ExistingUpload[];
  existingName?: string;
  onFilesChange?: (files: readonly File[]) => void;
  className?: string;
}

const empty: readonly ExistingUpload[] = [];
export function FileUpload({ label, description, name, accept = '', maxFiles, multiple = maxFiles !== undefined && maxFiles > 1,
  required = false, disabled = false, dropArea = 'expandable', defaultExistingFiles = empty, existingName = name,
  onFilesChange, className = '', ...sizeLimits }: FileUploadProps) {
  const id = useId();
  const chooser = useRef<HTMLInputElement>(null);
  const payload = useRef<HTMLInputElement>(null);
  const removers = useRef(new Map<string, HTMLButtonElement>());
  const serial = useRef(0);
  const [rows, setRows] = useState(() => storedRows(defaultExistingFiles));
  const current = useRef(rows);
  const { entries, errors, total } = validateFiles(rows, { accept, ...(maxFiles !== undefined && { maxFiles }), ...sizeLimits });
  const validity = errors.join('\n');
  useLayoutEffect(() => { chooser.current?.setCustomValidity(validity); }, [validity]);

  const commit = useCallback((next: UploadRow[]) => {
    current.current = next;
    setRows(next);
    if (payload.current) {
      const files = syncFiles(payload.current, next);
      onFilesChange?.(files);
    }
  }, [onFilesChange]);
  const add = useCallback((incoming: FileList) => {
    if (!chooser.current?.matches(':enabled') || !incoming.length) return;
    const files = Array.from(incoming).slice(0, multiple ? incoming.length : 1);
    const added: UploadRow[] = files.map(file => ({ key: `local-${++serial.current}`, source: 'local', file }));
    commit(multiple ? [...current.current, ...added] : added);
  }, [commit, multiple]);
  const { area, dragging, announcement, expanded, toggle, collapse, ownerDocument } = useFileDrop(chooser, dropArea, disabled, add);
  useEffect(() => {
    const form = chooser.current?.form;
    const reset = (event: Event) => queueMicrotask(() => {
      if (event.defaultPrevented || !chooser.current) return;
      collapse();
      commit(storedRows(defaultExistingFiles));
    });
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, [collapse, commit, defaultExistingFiles]);

  function remove(key: string) {
    if (!chooser.current?.matches(':enabled')) return;
    const index = current.current.findIndex(row => row.key === key);
    const next = current.current.filter(row => row.key !== key);
    const neighbor = next[index] ?? next.at(-1);
    commit(next);
    const target = neighbor ? removers.current.get(neighbor.key) : null;
    (target ?? chooser.current).focus();
  }
  const summary = rows.length ? `選択中：${rows.length}個、${formatBytes(total)}（${total.toLocaleString('ja-JP')}バイト）` : '';
  return <fieldset className={cn(styles.root, className)} disabled={disabled} data-multiple={multiple} data-has-error={!!validity || undefined}>
    <legend id={`${id}-label`}>{label}{required && '（必須）'}</legend>
    {description && <p id={`${id}-hint`}>{description}</p>}
    <div ref={area} className={dropArea === 'none' ? styles.picker : cn(styles.dropArea, 'dads-file-upload__area')}
      data-dragover={dragging && !expanded || undefined}>
      <div className={styles.buttonArea}>
        <label className={buttonClasses('outline', 'md', styles.choose)} data-type="outline" data-size="md"><span id={`${id}-choose`}>ファイルを選択</span>
          <input ref={chooser} type="file" accept={accept || undefined} multiple={multiple} required={required && !rows.length}
            aria-invalid={!!validity || undefined} aria-labelledby={`${id}-label ${id}-choose`} aria-describedby={`${id}-status ${id}-errors${description ? ` ${id}-hint` : ''}`}
            onChange={e => { if (e.currentTarget.files) add(e.currentTarget.files); e.currentTarget.value = ''; }} />
        </label>
        {dropArea !== 'none' && <p>または、このエリア内にドラッグ＆ドロップ</p>}
      </div>
      <p className={styles.selectSummary} id={`${id}-status`} role="status">{summary}</p>
      <div id={`${id}-errors`} role="alert">{errors.length > 0 && <ul className={styles.errorMessages}>{errors.map(error => <li key={error}>＊{error}</li>)}</ul>}</div>
      {dropArea === 'expandable' && <div className={styles.expandDropArea}><Checkbox size="md" checked={expanded} onChange={e => toggle(e.currentTarget.checked)}
        label="ドラッグ＆ドロップの範囲をこのブラウザウィンドウ全体に広げる" /></div>}
    </div>
    <div aria-live="polite" className="sr-only">{announcement}</div>
    {/* Keep the chooser reusable even when picking the exact same file again; submit a separate native FileList. */}
    <input ref={payload} type="file" name={name} multiple={multiple} hidden />
    {!rows.length ? <p className={styles.emptyMessage}>ファイルが選択されていません。</p> :
      <ul className={styles.fileList} role="list">{entries.map(({ key, file, source, errors: problems }) => <li className={styles.fileItem} key={key} data-error={!!problems.length || undefined}>
        <Button variant="text" size="xs" className={styles.removeButton} aria-label={`${file.name}を解除`} aria-describedby={problems.length ? `${id}-${key}-errors` : undefined}
          ref={node => { if (node) removers.current.set(key, node); else removers.current.delete(key); }} onClick={() => remove(key)}>解除</Button>
        <span className={styles.fileMarker} aria-hidden="true" />
        <div className={styles.fileInfo}><p><strong className={styles.fileName}>{file.name}</strong><span className={styles.fileMeta}>{formatBytes(file.size)}（{file.size.toLocaleString('ja-JP')}バイト）</span></p>
          {problems.length > 0 && <div id={`${id}-${key}-errors`}>{problems.map((error, index) => <p key={index}>＊{error}</p>)}</div>}
        </div>
        {source === 'stored' && <input type="hidden" name={existingName} value={file.id} />}
      </li>)}</ul>}
    {expanded && dragging && ownerDocument && createPortal(<div className={styles.viewportOverlay} aria-hidden="true"><div className={styles.viewportOverlayMessage}><span>このエリア内にファイルを</span><span>ドラッグ＆ドロップ</span></div></div>, ownerDocument.body)}
  </fieldset>;
}
