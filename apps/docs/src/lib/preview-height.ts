import { useEffect, type RefObject } from 'react';

// A modal dialog lives in the top layer and is sized by the iframe's viewport, so the
// content height alone would squeeze it into the space taken by its trigger buttons.
const MODAL_MIN_HEIGHT = 640;

function measure(root: HTMLElement): number {
  const content = Math.ceil(root.getBoundingClientRect().height);
  return document.querySelector('dialog:modal') ? Math.max(content, MODAL_MIN_HEIGHT) : content;
}

/** Reports the preview's height to the docs page that embeds it in an iframe. */
export function usePreviewHeight(
  rootRef: RefObject<HTMLElement | null>,
  framework: 'react' | 'vue',
  component: string,
) {
  useEffect(() => {
    if (window.parent === window) return;
    const root = rootRef.current;
    if (!root) return;
    const notify = () => {
      const height = measure(root);
      if (height <= 0) return;
      window.parent.postMessage(
        { type: 'dads-preview-height', framework, component, height },
        window.location.origin,
      );
    };
    const resizeObserver = new ResizeObserver(notify);
    resizeObserver.observe(root);
    // Watch the whole body: Vue teleports and dialogs can render outside the preview root.
    const mutationObserver = new MutationObserver(notify);
    mutationObserver.observe(document.body, { childList: true, subtree: true, attributes: true });
    notify();
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [rootRef, framework, component]);
}
