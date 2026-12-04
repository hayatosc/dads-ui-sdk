import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import type { Component } from 'vue';

const vueExamples = import.meta.glob<{ default: Component }>('../../examples/vue/*.vue');

export const Route = createFileRoute('/preview/vue/$id')({
  component: VuePreviewPage,
});

function VuePreviewPage() {
  const { id } = Route.useParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let disposed = false;
    let unmountMain: (() => void) | undefined;
    let unmountTrail: (() => void) | undefined;

    async function mount() {
      const targetKey =
        id === 'button' || id === 'combobox'
          ? '../../examples/vue/Catalogue.vue'
          : `../../examples/vue/${id}.vue`;
      const loader = vueExamples[targetKey];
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

      if (id === 'breadcrumb' && trailRef.current) {
        const trailApp = createApp(mod.default, { trailOnly: true });
        trailApp.mount(trailRef.current);
        unmountTrail = () => trailApp.unmount();
      }
    }

    void mount();

    return () => {
      disposed = true;
      unmountMain?.();
      unmountTrail?.();
    };
  }, [id]);

  useEffect(() => {
    if (window.parent === window) return;
    const root = rootRef.current;
    if (!root) return;
    const notify = () => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      if (height <= 0) return;
      window.parent.postMessage(
        { type: 'dads-preview-height', framework: 'vue', component: id, height },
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
      {id === 'breadcrumb' && <div ref={trailRef} className="px-6 pt-6" />}
      <main className="p-6 leading-[normal]">
        <h1 className="sr-only">{id} の Vue プレビュー</h1>
        {missing ? (
          <p className="text-sm text-dads-gray-700">この部品の Vue 使用例はありません。</p>
        ) : (
          <div ref={mountRef} />
        )}
      </main>
    </div>
  );
}
