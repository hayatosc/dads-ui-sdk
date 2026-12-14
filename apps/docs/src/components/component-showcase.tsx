import { NoticeBlock } from '@dads-ui/react/notice-block';
import { Tab } from '@dads-ui/react/tab';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import exampleMeta from 'virtual:dads-example-meta';
import { frameworkPreference, usePreference, type Framework } from '../lib/preferences';
import { labelCode } from '../lib/code-label';
import type { ExampleBundle, FrameworkCode } from '../lib/example-code';
import { isTrustedSameOrigin } from '../lib/origin';
import { CopyButton } from './copy-button';

/** The page's example code, rendered on the server so the code tab works before hydration. */
export const ComponentExampleContext = createContext<ExampleBundle | undefined>(undefined);

type ViewMode = 'preview' | 'code';

export interface ComponentShowcaseProps {
  id: string;
  label: string;
}

function isFrameworkCode(value: unknown): value is FrameworkCode {
  if (typeof value !== 'object' || value === null) return false;
  return (
    typeof Reflect.get(value, 'code') === 'string' &&
    typeof Reflect.get(value, 'html') === 'string' &&
    typeof Reflect.get(value, 'previewPath') === 'string'
  );
}

function parseExampleBundle(value: unknown): ExampleBundle | null {
  if (typeof value !== 'object' || value === null) return null;
  const react = Reflect.get(value, 'react');
  const vue = Reflect.get(value, 'vue');
  const bundle: ExampleBundle = {};
  if (isFrameworkCode(react)) bundle.react = react;
  if (isFrameworkCode(vue)) bundle.vue = vue;
  return bundle;
}

const frameworkToggleActiveClass =
  'min-h-9 rounded-6 border border-solid-gray-420 bg-white px-3.5 text-sm font-bold text-solid-gray-900 transition-colors focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2';

const frameworkToggleIdleClass =
  'min-h-9 rounded-6 border border-transparent bg-transparent px-3.5 text-sm font-normal text-solid-gray-700 transition-colors hover:text-solid-gray-900 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2';

export function ComponentShowcase(props: ComponentShowcaseProps) {
  return <ComponentShowcaseBody key={props.id} {...props} />;
}

function ComponentShowcaseBody({ id, label }: ComponentShowcaseProps) {
  const meta = exampleMeta[id];
  const hasReact = Boolean(meta?.react);
  const hasVue = Boolean(meta?.vue);

  const [preferred, setFramework] = usePreference(frameworkPreference);
  const framework: Framework = (preferred === 'vue' && hasVue) || !hasReact ? 'vue' : 'react';
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [height, setHeight] = useState<number>(320);
  const pageExamples = useContext(ComponentExampleContext);
  const [bundleState, setBundleState] = useState<{
    bundle: ExampleBundle | null;
    error: boolean;
  }>(() => ({ bundle: pageExamples ?? null, error: false }));
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeMeta = framework === 'vue' && meta?.vue ? meta.vue : meta?.react;
  const activeCode =
    framework === 'vue' && bundleState.bundle?.vue
      ? bundleState.bundle.vue
      : bundleState.bundle?.react;

  useEffect(() => {
    if (pageExamples) return;
    let cancelled = false;
    fetch(`/examples/${id}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: unknown) => {
        const parsed = parseExampleBundle(data);
        if (!cancelled && parsed) {
          setBundleState({ bundle: parsed, error: false });
        }
      })
      .catch(() => {
        if (!cancelled) setBundleState({ bundle: null, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [id, pageExamples]);

  function updateHeight(rawHeight: number) {
    if (!Number.isFinite(rawHeight) || rawHeight <= 0) return;
    setHeight(Math.max(120, Math.ceil(rawHeight) + 8));
  }

  function syncIframeHeight() {
    try {
      const root = iframeRef.current?.contentDocument?.body.firstElementChild;
      const measured =
        root?.getBoundingClientRect().height ??
        iframeRef.current?.contentDocument?.documentElement.scrollHeight ??
        0;
      if (measured > 0) updateHeight(measured);
    } catch {
      // Ignore cross-origin access; postMessage handles height updates.
    }
  }

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (!isTrustedSameOrigin(event)) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data: unknown = event.data;
      if (typeof data !== 'object' || data === null) return;
      if (Reflect.get(data, 'type') !== 'dads-preview-height') return;
      const rawHeight = Reflect.get(data, 'height');
      if (typeof rawHeight !== 'number') return;
      updateHeight(rawHeight);
    }
    window.addEventListener('message', handleMessage);
    // Sync once after hydration in case the iframe already loaded and posted before listeners mounted.
    const raf = window.requestAnimationFrame(syncIframeHeight);
    return () => {
      window.removeEventListener('message', handleMessage);
      window.cancelAnimationFrame(raf);
    };
  }, [framework]);

  // The iframe is keyed by framework, so a new one starts at the default height.
  const [heightFramework, setHeightFramework] = useState(framework);
  if (heightFramework !== framework) {
    setHeightFramework(framework);
    setHeight(320);
  }

  function handleFrameworkChange(next: Framework) {
    if (next !== framework) setFramework(next);
  }

  if (!activeMeta) {
    return (
      <NoticeBlock color="gray" variant="border-rounded" className="my-6">
        <p className="m-0 text-sm text-solid-gray-700">
          このコンポーネントの使用例はまだ登録されていません。
        </p>
      </NoticeBlock>
    );
  }

  const previewPanel = (
    <div className="overflow-hidden bg-white">
      <iframe
        ref={iframeRef}
        key={`${id}-${framework}`}
        src={activeMeta.previewPath}
        title={`${label}（${framework === 'react' ? 'React' : 'Vue'}）のライブプレビュー`}
        className="block w-full border-0 bg-white"
        style={{ height: `${height}px` }}
        onLoad={syncIframeHeight}
        loading="lazy"
      />
    </div>
  );

  const codePanel = (
    <div className="min-w-0 overflow-hidden bg-solid-gray-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-solid-gray-420 bg-white px-3 py-2">
        <span className="truncate font-mono text-sm text-solid-gray-700">
          {framework === 'react' ? `${id}.tsx` : `${id}.vue`}
        </span>
        {activeCode && <CopyButton text={activeCode.code} subject={`${label} のコード`} />}
      </div>
      {activeCode ? (
        <div
          data-docs-code=""
          className="[&_pre]:max-h-120"
          dangerouslySetInnerHTML={{ __html: labelCode(activeCode.html, `${label} のコード`) }}
        />
      ) : bundleState.error ? (
        <p className="m-0 p-4 text-sm text-solid-gray-700">
          サンプルコードを読み込めませんでした。ページを再読み込みしてください。
        </p>
      ) : (
        <p className="m-0 p-4 text-sm text-solid-gray-700">コードを読み込み中…</p>
      )}
    </div>
  );

  return (
    <section aria-label={`${label} のプレビューとコード`} className="my-6 space-y-3">
      {(hasReact || hasVue) && (
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-8 border border-solid-gray-420 bg-solid-gray-50 p-1"
          role="group"
          aria-label="フレームワーク切り替え"
        >
          {hasReact && (
            <button
              type="button"
              aria-pressed={framework === 'react'}
              onClick={() => handleFrameworkChange('react')}
              className={
                framework === 'react' ? frameworkToggleActiveClass : frameworkToggleIdleClass
              }
            >
              React
            </button>
          )}
          {hasVue && (
            <button
              type="button"
              aria-pressed={framework === 'vue'}
              onClick={() => handleFrameworkChange('vue')}
              className={
                framework === 'vue' ? frameworkToggleActiveClass : frameworkToggleIdleClass
              }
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
        items={[
          { value: 'preview', label: 'プレビュー', panel: previewPanel },
          { value: 'code', label: 'コード', panel: codePanel },
        ]}
      />
    </section>
  );
}
