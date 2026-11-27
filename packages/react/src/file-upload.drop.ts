'use client';

import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import {
  claimFileDrop,
  fileDragAction,
  fileDragExpiryMs,
  fileDropIntent,
  idleFileDrag,
  nextFileDrag,
  ownsFileDrop,
  releaseFileDrop,
  type DropArea,
  type FileDragAction,
} from '@dads-ui/core/file-upload.drop-model';

export type { DropArea } from '@dads-ui/core/file-upload.drop-model';

export function useFileDrop(
  input: RefObject<HTMLInputElement | null>,
  mode: DropArea,
  disabled: boolean,
  add: (files: FileList) => void,
) {
  const area = useRef<HTMLDivElement>(null);
  const [ownerDocument, setOwnerDocument] = useState<Document | null>(null);
  const [dragging, setDragging] = useState(false);
  const [announcement, announce] = useState('');
  const addFiles = useRef(add);
  useLayoutEffect(() => {
    addFiles.current = add;
  }, [add]);
  const resetDrag = useCallback(() => {
    setDragging(false);
    announce('');
  }, []);
  const collapse = useCallback(() => {
    resetDrag();
    setOwnerDocument(null);
  }, [resetDrag]);
  const permission = disabled ? 'disabled' : mode;
  const [previousPermission, setPreviousPermission] = useState(permission);
  if (previousPermission !== permission) {
    setPreviousPermission(permission);
    collapse();
  }
  const expanded = ownerDocument !== null && permission === 'expandable';

  function toggle(checked: boolean) {
    const doc = input.current?.ownerDocument;
    if (!doc) return;
    if (checked && mode === 'expandable' && input.current?.matches(':enabled')) {
      claimFileDrop(doc, collapse);
      resetDrag();
      setOwnerDocument(doc);
    } else collapse();
  }
  useEffect(() => {
    if (!ownerDocument) return;
    return () => releaseFileDrop(ownerDocument, collapse);
  }, [ownerDocument, collapse]);

  useEffect(() => {
    const target = expanded ? ownerDocument.documentElement : area.current;
    if (!target || mode === 'none' || disabled) return;
    const doc = target.ownerDocument;
    const view = doc.defaultView;
    if (!view) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: expanded };
    let drag = idleFileDrag;
    let timer = 0;

    const applyDrag = (action: FileDragAction) => {
      const next = nextFileDrag(drag, action);
      if (!next.active) view.clearTimeout(timer);
      if (next.active !== drag.active || next.message !== drag.message) {
        setDragging(next.active);
        announce(next.message);
      }
      drag = next;
    };

    const handle = (event: DragEvent, action: 'dragenter' | 'dragover' | 'drop') => {
      const transfer = event.dataTransfer;
      if (!transfer) return;
      const intent = fileDropIntent(
        transfer.types,
        input.current?.matches(':enabled') === true,
        expanded ? (ownsFileDrop(doc, collapse) ? 'window' : 'unowned-window') : 'local',
      );
      if (intent === 'ignore') return;
      applyDrag(fileDragAction(intent, action));
      if (intent === 'end') return;
      event.preventDefault();
      if (expanded) event.stopPropagation();
      if (action === 'drop') {
        if (intent === 'accept') {
          addFiles.current(transfer.files);
          input.current?.focus();
        }
      } else {
        transfer.dropEffect = intent === 'accept' ? 'copy' : 'none';
        if (intent === 'reject') return;
        view.clearTimeout(timer);
        timer = view.setTimeout(() => applyDrag('expire'), fileDragExpiryMs);
      }
    };

    target.addEventListener('dragenter', (event) => handle(event, 'dragenter'), options);
    target.addEventListener('dragover', (event) => handle(event, 'dragover'), options);
    target.addEventListener('dragleave', () => applyDrag('dragleave'), options);
    target.addEventListener('drop', (event) => handle(event, 'drop'), options);
    view.addEventListener('blur', () => applyDrag('cancel'), options);
    view.addEventListener('dragend', () => applyDrag('cancel'), options);
    return () => {
      controller.abort();
      view.clearTimeout(timer);
    };
  }, [collapse, disabled, expanded, input, mode, ownerDocument]);
  return { area, dragging, announcement, expanded, toggle, collapse, ownerDocument };
}
