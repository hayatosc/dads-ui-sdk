'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { syncFiles } from './file-upload.files';
import { Button, buttonClasses } from '../button';
import { Checkbox } from '../checkbox';
import { type DropArea, useFileDrop } from './file-upload.drop';
import {
  type ExistingUpload,
  type FileLimits,
  type UploadRow,
  defaultUploadMultiple,
  fileSizeLabel,
  selectFiles,
  storedRows,
  uploadSelectionSummary,
  validateFiles,
} from '@dads-ui/core/file-upload.model';
import { styles } from '@dads-ui/styles/file-upload';
import '@dads-ui/styles/theme.css';

export type { ExistingUpload } from '@dads-ui/core/file-upload.model';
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
export function FileUpload({
  label,
  description,
  name,
  accept = '',
  maxFiles,
  multiple = defaultUploadMultiple(maxFiles),
  required = false,
  disabled = false,
  dropArea = 'expandable',
  defaultExistingFiles = empty,
  existingName = name,
  onFilesChange,
  className = '',
  ...sizeLimits
}: FileUploadProps) {
  const id = useId();
  const chooser = useRef<HTMLInputElement>(null);
  const payload = useRef<HTMLInputElement>(null);
  const removers = useRef(new Map<string, HTMLButtonElement>());
  const serial = useRef(0);
  const [rows, setRows] = useState(() => storedRows(defaultExistingFiles));
  const current = useRef(rows);
  const { entries, errors, total } = validateFiles(rows, {
    accept,
    ...(maxFiles !== undefined && { maxFiles }),
    ...sizeLimits,
  });
  const validity = errors.join('\n');
  useLayoutEffect(() => {
    chooser.current?.setCustomValidity(validity);
  }, [validity]);

  const commit = useCallback(
    (next: UploadRow[]) => {
      current.current = next;
      setRows(next);
      if (payload.current) {
        const files = syncFiles(payload.current, next);
        onFilesChange?.(files);
      }
    },
    [onFilesChange],
  );
  const add = useCallback(
    (incoming: FileList) => {
      if (!chooser.current?.matches(':enabled') || !incoming.length) return;
      const selected = selectFiles(current.current, incoming, multiple, serial.current);
      serial.current = selected.serial;
      commit(selected.rows);
    },
    [commit, multiple],
  );
  const { area, dragging, announcement, expanded, toggle, collapse, ownerDocument } = useFileDrop(
    chooser,
    dropArea,
    disabled,
    add,
  );
  // A re-render while a reset is pending must not drop it, so the listener reads the latest values.
  const resetTo = useRef({ collapse, commit, defaultExistingFiles });
  useLayoutEffect(() => {
    resetTo.current = { collapse, commit, defaultExistingFiles };
  });
  useEffect(() => {
    const form = chooser.current?.form;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let events: Event[] = [];
    // A trusted reset runs microtasks between listeners, before a later one can cancel it.
    const reset = (event: Event) => {
      events.push(event);
      timer ??= setTimeout(() => {
        timer = undefined;
        const accepted = events.some((pending) => !pending.defaultPrevented);
        events = [];
        if (!accepted || !chooser.current) return;
        const latest = resetTo.current;
        latest.collapse();
        latest.commit(storedRows(latest.defaultExistingFiles));
      });
    };
    form?.addEventListener('reset', reset);
    return () => {
      clearTimeout(timer);
      form?.removeEventListener('reset', reset);
    };
  }, []);

  function remove(key: string) {
    if (!chooser.current?.matches(':enabled')) return;
    const index = current.current.findIndex((row) => row.key === key);
    const next = current.current.filter((row) => row.key !== key);
    const neighbor = next[index] ?? next.at(-1);
    commit(next);
    const target = neighbor ? removers.current.get(neighbor.key) : null;
    (target ?? chooser.current).focus();
  }
  const summary = uploadSelectionSummary(rows.length, total);
  return (
    <fieldset
      className={cn(styles.root, className)}
      disabled={disabled}
      data-multiple={multiple}
      data-has-error={!!validity || undefined}
    >
      <legend id={`${id}-label`}>
        {label}
        {required && '（必須）'}
      </legend>
      {description && <p id={`${id}-hint`}>{description}</p>}
      <div
        ref={area}
        className={dropArea === 'none' ? styles.picker : styles.dropArea}
        data-dragover={(dragging && !expanded) || undefined}
      >
        <div className={styles.buttonArea}>
          <label
            className={buttonClasses('outline', 'md', styles.choose)}
            data-type="outline"
            data-size="md"
          >
            <span id={`${id}-choose`}>ファイルを選択</span>
            <input
              ref={chooser}
              type="file"
              accept={accept || undefined}
              multiple={multiple}
              required={required && !rows.length}
              aria-invalid={!!validity || undefined}
              aria-labelledby={`${id}-label ${id}-choose`}
              aria-describedby={`${id}-status ${id}-errors${description ? ` ${id}-hint` : ''}`}
              onChange={(e) => {
                if (e.currentTarget.files) add(e.currentTarget.files);
                e.currentTarget.value = '';
              }}
            />
          </label>
          {dropArea !== 'none' && <p>または、このエリア内にドラッグ＆ドロップ</p>}
        </div>
        <p className={styles.selectSummary} id={`${id}-status`} role="status">
          {summary}
        </p>
        <div id={`${id}-errors`} role="alert">
          {errors.length > 0 && (
            <ul className={styles.errorMessages}>
              {errors.map((error) => (
                <li key={error}>＊{error}</li>
              ))}
            </ul>
          )}
        </div>
        {dropArea === 'expandable' && (
          <div className={styles.expandDropArea}>
            <Checkbox
              size="md"
              checked={expanded}
              onChange={(e) => toggle(e.currentTarget.checked)}
              label="ドラッグ＆ドロップの範囲をこのブラウザウィンドウ全体に広げる"
            />
          </div>
        )}
      </div>
      <div aria-live="polite" className={styles.announcement}>
        {announcement}
      </div>
      {/* Keep the chooser reusable even when picking the exact same file again; submit a separate native FileList. */}
      <input ref={payload} type="file" name={name} multiple={multiple} hidden />
      {!rows.length ? (
        <p className={styles.emptyMessage}>ファイルが選択されていません。</p>
      ) : (
        <ul className={styles.fileList} role="list">
          {entries.map(({ key, file, source, errors: problems }) => (
            <li className={styles.fileItem} key={key} data-error={!!problems.length || undefined}>
              <Button
                variant="text"
                size="xs"
                className={styles.removeButton}
                aria-label={`${file.name}を解除`}
                aria-describedby={problems.length ? `${id}-${key}-errors` : undefined}
                ref={(node) => {
                  if (node) removers.current.set(key, node);
                  else removers.current.delete(key);
                }}
                onClick={() => remove(key)}
              >
                解除
              </Button>
              <span className={styles.fileMarker} aria-hidden="true" />
              <div className={styles.fileInfo}>
                <p>
                  <strong className={styles.fileName}>{file.name}</strong>
                  <span className={styles.fileMeta}>{fileSizeLabel(file.size)}</span>
                </p>
                {problems.length > 0 && (
                  <div id={`${id}-${key}-errors`}>
                    {problems.map((error, index) => (
                      <p key={index}>＊{error}</p>
                    ))}
                  </div>
                )}
              </div>
              {source === 'stored' && <input type="hidden" name={existingName} value={file.id} />}
            </li>
          ))}
        </ul>
      )}
      {expanded &&
        dragging &&
        ownerDocument &&
        createPortal(
          <div className={styles.viewportOverlay} aria-hidden="true">
            <div className={styles.viewportOverlayMessage}>
              <span>このエリア内にファイルを</span>
              <span>ドラッグ＆ドロップ</span>
            </div>
          </div>,
          ownerDocument.body,
        )}
    </fieldset>
  );
}
