import { createFileRoute } from '@tanstack/react-router';
import { createElement, lazy, Suspense, useEffect, useRef, type ComponentType } from 'react';

const reactDemos = import.meta.glob<{ default: ComponentType }>('../../demos/react/*.tsx');
const reactExamples = import.meta.glob<{ default: ComponentType }>('../../examples/react/*.tsx');

function buildComponentMap(): Map<string, ComponentType> {
  const map = new Map<string, ComponentType>();
  for (const [path, loader] of Object.entries(reactExamples)) {
    const id = path.slice('../../examples/react/'.length, -'.tsx'.length);
    map.set(id, lazy(loader));
  }
  for (const [path, loader] of Object.entries(reactDemos)) {
    const id = path.slice('../../demos/react/'.length, -'.tsx'.length);
    map.set(id, lazy(loader));
  }
  return map;
}

const reactComponents = buildComponentMap();

export const Route = createFileRoute('/preview/react/$id')({
  component: ReactPreviewPage,
});

function ReactPreviewPage() {
  const { id } = Route.useParams();
  const exampleComponent = reactComponents.get(id) ?? null;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.parent === window) return;
    const root = rootRef.current;
    if (!root) return;
    const notify = () => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      if (height <= 0) return;
      window.parent.postMessage(
        { type: 'dads-preview-height', framework: 'react', component: id, height },
        window.location.origin,
      );
    };
    const resizeObserver = new ResizeObserver(notify);
    resizeObserver.observe(root);
    const mutationObserver = new MutationObserver(notify);
    mutationObserver.observe(root, { childList: true, subtree: true, attributes: true });
    notify();
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [id]);

  return (
    <div ref={rootRef} className="bg-dads-white">
      <main className="p-6">
        <h1 className="sr-only">{id} のプレビュー</h1>
        {exampleComponent ? (
          <Suspense
            fallback={
              <p data-example-loading="" aria-busy="true" className="text-sm text-dads-gray-700">
                読み込み中…
              </p>
            }
          >
            {createElement(exampleComponent)}
          </Suspense>
        ) : (
          <p className="text-sm text-dads-gray-700">この部品の使用例はありません。</p>
        )}
      </main>
    </div>
  );
}
