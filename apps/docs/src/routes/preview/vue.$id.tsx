import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import type { Component } from 'vue';
import { usePreviewHeight } from '../../lib/preview-height';

const vueDemos = import.meta.glob<{ default: Component }>('../../demos/vue/*.vue');
const vueExamples = import.meta.glob<{ default: Component }>('../../examples/vue/*.vue');

export const Route = createFileRoute('/preview/vue/$id')({
  head: ({ params }) => ({
    meta: [
      { title: `${params.id}（Vue）のプレビュー | DADS UI` },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: VuePreviewPage,
});

function VuePreviewPage() {
  const { id } = Route.useParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let disposed = false;
    let unmountMain: (() => void) | undefined;

    async function mount() {
      const demoLoader = vueDemos[`../../demos/vue/${id}.vue`];
      const fallbackKey =
        id === 'button' || id === 'combobox'
          ? '../../examples/vue/Catalogue.vue'
          : `../../examples/vue/${id}.vue`;
      const loader = demoLoader ?? vueExamples[fallbackKey];
      if (!loader) {
        setMissing(true);
        return;
      }
      setMissing(false);
      const [{ createApp }, mod] = await Promise.all([import('vue'), loader()]);
      if (disposed || !mountRef.current) return;

      const app = createApp(mod.default);
      app.mount(mountRef.current);
      unmountMain = () => app.unmount();
    }

    void mount();

    return () => {
      disposed = true;
      unmountMain?.();
    };
  }, [id]);

  usePreviewHeight(rootRef, 'vue', id);

  return (
    <div ref={rootRef} className="bg-white">
      <main className="p-6">
        <h1 className="sr-only">{id} の Vue プレビュー</h1>
        {missing ? (
          <p className="text-sm text-solid-gray-700">この部品の Vue 使用例はありません。</p>
        ) : (
          <div ref={mountRef} />
        )}
      </main>
    </div>
  );
}
