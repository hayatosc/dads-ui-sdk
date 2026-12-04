import { NoticeBlock } from '@dads-ui/react/notice-block';
import { Tab } from '@dads-ui/react/tab';
import { useEffect, useRef, useState } from 'react';
import exampleMeta from 'virtual:dads-example-meta';
import { isTrustedSameOrigin } from '../lib/origin';
import { CopyButton } from './copy-button';

interface FrameworkCode {
  code: string;
  html: string;
  previewPath: string;
}

interface ExampleBundle {
  react?: FrameworkCode;
  vue?: FrameworkCode;
}

type Framework = 'react' | 'vue';
type ViewMode = 'preview' | 'code';

export interface ComponentShowcaseProps {
  id: string;
  label: string;
}

export function ComponentShowcase({ id, label }: ComponentShowcaseProps) {
  const meta = exampleMeta[id];
  const hasReact = Boolean(meta?.react);
  const hasVue = Boolean(meta?.vue);

  const [framework, setFramework] = useState<Framework>(hasReact ? 'react' : 'vue');
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [height, setHeight] = useState<number>(320);
  const [codeBundle, setCodeBundle] = useState<ExampleBundle | null>(null);
  const [codeError, setCodeError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeMeta = framework === 'vue' && meta?.vue ? meta.vue : meta?.react;
  const activeCode = framework === 'vue' && codeBundle?.vue ? codeBundle.vue : codeBundle?.react;

  useEffect(() => {
    setFramework(hasReact ? 'react' : 'vue');
    setViewMode('preview');
  }, [id, hasReact]);

  useEffect(() => {
    setHeight(320);
  }, [id, framework]);

  useEffect(() => {
    let cancelled = false;
    setCodeBundle(null);
    setCodeError(false);
    fetch(`/examples/${id}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: unknown) => {
        if (!cancelled && typeof data === 'object' && data !== null) {
          setCodeBundle(data as ExampleBundle);
        }
      })
      .catch(() => {
        if (!cancelled) setCodeError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (!isTrustedSameOrigin(event)) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data: unknown = event.data;
      if (typeof data !== 'object' || data === null) return;
      if (Reflect.get(data, 'type') !== 'dads-preview-height') return;
      const rawHeight = Reflect.get(data, 'height');
      if (typeof rawHeight !== 'number' || !Number.isFinite(rawHeight)) return;
      const clamped = Math.max(120, Math.min(1100, Math.ceil(rawHeight) + 8));
      setHeight(clamped);
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  if (!activeMeta) {
    return (
      <NoticeBlock color="gray" variant="border-rounded" className="my-6">
        <p className="m-0 text-sm text-dads-gray-700">
          このコンポーネントの使用例はまだ登録されていません。
        </p>
      </NoticeBlock>
    );
  }

  const previewPanel = (
    <div className="overflow-hidden bg-dads-white">
      <iframe
        ref={iframeRef}
        key={`${id}-${framework}`}
        src={activeMeta.previewPath}
        title={`${label}（${framework === 'react' ? 'React' : 'Vue'}）のライブプレビュー`}
        className="block w-full border-0 bg-dads-white"
        style={{ height: `${height}px` }}
        loading="lazy"
      />
    </div>
  );

  const codePanel = (
    <div className="min-w-0 overflow-hidden bg-dads-gray-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dads-gray-200 bg-dads-white px-3 py-2">
        <span className="truncate font-mono text-xs text-dads-gray-700">
          {framework === 'react' ? `examples/${id}.tsx` : `examples/${id}.vue`}
        </span>
        {activeCode && <CopyButton text={activeCode.code} subject={`${label} のコード`} />}
      </div>
      {activeCode ? (
        <div
          className="dads-docs-code max-h-120 overflow-auto"
          dangerouslySetInnerHTML={{ __html: activeCode.html }}
        />
      ) : codeError ? (
        <p className="m-0 p-4 text-sm text-dads-gray-700">
          サンプルコードを読み込めませんでした。ページを再読み込みしてください。
        </p>
      ) : (
        <p className="m-0 p-4 text-sm text-dads-gray-700">コードを読み込み中…</p>
      )}
    </div>
  );

  return (
    <section aria-label={`${label} のプレビューとコード`} className="my-6 space-y-3">
      {(hasReact || hasVue) && (
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-dads-gray-200 bg-dads-gray-50 p-1"
          role="group"
          aria-label="フレームワーク切り替え"
        >
          {hasReact && (
            <button
              type="button"
              aria-pressed={framework === 'react'}
              onClick={() => setFramework('react')}
              className={`min-h-9 rounded-md border px-3.5 text-sm transition-colors focus-visible:dads-focus-outline focus-visible:dads-focus-halo ${
                framework === 'react'
                  ? 'border-dads-gray-300 bg-dads-white font-bold text-dads-gray-900'
                  : 'border-transparent bg-transparent font-normal text-dads-gray-700 hover:text-dads-gray-900'
              }`}
            >
              React
            </button>
          )}
          {hasVue && (
            <button
              type="button"
              aria-pressed={framework === 'vue'}
              onClick={() => setFramework('vue')}
              className={`min-h-9 rounded-md border px-3.5 text-sm transition-colors focus-visible:dads-focus-outline focus-visible:dads-focus-halo ${
                framework === 'vue'
                  ? 'border-dads-gray-300 bg-dads-white font-bold text-dads-gray-900'
                  : 'border-transparent bg-transparent font-normal text-dads-gray-700 hover:text-dads-gray-900'
              }`}
            >
              Vue
            </button>
          )}
        </div>
      )}

      <Tab
        mode="application"
        label={`${label} の表示モード`}
        value={viewMode}
        onValueChange={(next) => {
          if (next === 'preview' || next === 'code') setViewMode(next);
        }}
        className="dads-docs-tabs"
        items={[
          { value: 'preview', label: 'プレビュー', panel: previewPanel },
          { value: 'code', label: 'コード', panel: codePanel },
        ]}
      />
    </section>
  );
}
