'use client';

import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type DropArea = 'expandable' | 'local' | 'none';
const owners = new WeakMap<Document, () => void>();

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
      owners.get(doc)?.();
      owners.set(doc, collapse);
      resetDrag();
      setOwnerDocument(doc);
    } else collapse();
  }
  useEffect(() => {
    if (!ownerDocument) return;
    return () => {
      if (owners.get(ownerDocument) === collapse) owners.delete(ownerDocument);
    };
  }, [ownerDocument, collapse]);

  useEffect(() => {
    const target: HTMLElement | null = expanded ? ownerDocument.documentElement : area.current;
    const doc = target?.ownerDocument;
    const view = doc?.defaultView;
    if (!target || !doc || !view || mode === 'none' || disabled) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: expanded };
    let depth = 0,
      timer = 0,
      active = false;
    function end(message = '') {
      view?.clearTimeout(timer);
      depth = 0;
      if (active) {
        active = false;
        setDragging(false);
        announce(message);
      }
    }
    function eligible(event: DragEvent) {
      return (
        event.dataTransfer?.types.includes('Files') &&
        (!expanded || (doc && owners.get(doc) === collapse))
      );
    }
    function track(event: DragEvent) {
      if (!eligible(event)) return;
      const enabled = input.current?.matches(':enabled') === true;
      if (!enabled && expanded) {
        end();
        return;
      }
      event.preventDefault();
      if (expanded) event.stopPropagation();
      if (event.dataTransfer) event.dataTransfer.dropEffect = enabled ? 'copy' : 'none';
      if (!enabled) {
        end();
        return;
      }
      if (!active) {
        active = true;
        setDragging(true);
        announce('ここにドロップできます。');
      }
      if (event.type === 'dragenter') depth++;
      view?.clearTimeout(timer);
      if (view) timer = view.setTimeout(() => end('ドロップエリア外。'), 1200);
    }
    target.addEventListener('dragenter', track, options);
    target.addEventListener('dragover', track, options);
    target.addEventListener(
      'dragleave',
      () => {
        if (active && --depth <= 0) end('ドロップエリア外。');
      },
      options,
    );
    target.addEventListener(
      'drop',
      (event) => {
        if (!eligible(event) || !event.dataTransfer) return;
        const enabled = input.current?.matches(':enabled') === true;
        end();
        if (!enabled && expanded) return;
        event.preventDefault();
        if (expanded) event.stopPropagation();
        if (enabled) {
          addFiles.current(event.dataTransfer.files);
          input.current?.focus();
        }
      },
      options,
    );
    view.addEventListener('blur', () => end(), options);
    view.addEventListener('dragend', () => end(), options);
    return () => {
      controller.abort();
      view.clearTimeout(timer);
    };
  }, [collapse, disabled, expanded, input, mode, ownerDocument]);
  return { area, dragging, announcement, expanded, toggle, collapse, ownerDocument };
}
