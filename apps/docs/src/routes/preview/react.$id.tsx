import { createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense, useEffect, useRef, type ComponentType } from 'react';

const reactExamples = import.meta.glob<{ default: ComponentType }>('../../examples/react/*.tsx');
const BreadcrumbTrail = lazy(() =>
  import('../../examples/react/breadcrumb').then(({ BreadcrumbTrail }) => ({
    default: BreadcrumbTrail,
  })),
);

const lazyCache = new Map<string, ComponentType>();

function getExampleComponent(id: string): ComponentType | null {
  const cached = lazyCache.get(id);
  if (cached) return cached;
  const loader = reactExamples[`../../examples/react/${id}.tsx`];
  if (!loader) return null;
  const Comp = lazy(loader);
  lazyCache.set(id, Comp);
  return Comp;
}

export const Route = createFileRoute('/preview/react/$id')({
  component: ReactPreviewPage,
});

function ReactPreviewPage() {
  const { id } = Route.useParams();
  const Example = getExampleComponent(id);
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
    <div ref={rootRef} className="bg-dads-white text-dads-black">
      {id === 'breadcrumb' && (
        <div className="px-6 pt-6">
          <Suspense fallback={null}>
            <BreadcrumbTrail />
          </Suspense>
        </div>
      )}
      <main className="p-6 leading-[normal]">
        <h1 className="sr-only">{id} のプレビュー</h1>
        {Example ? (
          <Suspense
            fallback={
              <p data-example-loading="" aria-busy="true" className="text-sm text-dads-gray-700">
                読み込み中…
              </p>
            }
          >
            <Example />
          </Suspense>
        ) : (
          <p className="text-sm text-dads-gray-700">この部品の使用例はありません。</p>
        )}
      </main>
    </div>
  );
}
