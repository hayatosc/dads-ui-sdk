import { createFileRoute } from '@tanstack/react-router';
import { createElement, lazy, Suspense, useRef, type ComponentType } from 'react';
import { usePreviewHeight } from '../../lib/preview-height';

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
  head: ({ params }) => ({
    meta: [
      { title: `${params.id}（React）のプレビュー | DADS UI` },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: ReactPreviewPage,
});

function ReactPreviewPage() {
  const { id } = Route.useParams();
  const exampleComponent = reactComponents.get(id) ?? null;
  const rootRef = useRef<HTMLDivElement>(null);

  usePreviewHeight(rootRef, 'react', id);

  return (
    <div ref={rootRef} className="bg-white">
      <main className="p-6">
        <h1 className="sr-only">{id} のプレビュー</h1>
        {exampleComponent ? (
          <Suspense
            fallback={
              <p data-example-loading="" aria-busy="true" className="text-sm text-solid-gray-700">
                読み込み中…
              </p>
            }
          >
            {createElement(exampleComponent)}
          </Suspense>
        ) : (
          <p className="text-sm text-solid-gray-700">この部品の使用例はありません。</p>
        )}
      </main>
    </div>
  );
}
