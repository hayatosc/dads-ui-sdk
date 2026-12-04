import { Button } from '@dads-ui/react/button';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { NoticeBlock } from '@dads-ui/react/notice-block';
import { Tab } from '@dads-ui/react/tab';
import { UtilityLink } from '@dads-ui/react/utility-link';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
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
type ViewportPreset = 'full' | 'tablet' | 'mobile';

const VIEWPORT_WIDTHS: Record<ViewportPreset, string> = {
  full: '100%',
  tablet: '768px',
  mobile: '320px',
};

export interface ComponentShowcaseProps {
  id: string;
  label: string;
}

export function ComponentShowcase({ id, label }: ComponentShowcaseProps) {
  const meta = exampleMeta[id];
  const hasReact = Boolean(meta?.react);
  const hasVue = Boolean(meta?.vue);

  const [framework, setFramework] = useState<Framework>(hasReact ? 'react' : 'vue');
  const [viewport, setViewport] = useState<ViewportPreset>('full');
  const [height, setHeight] = useState<number>(320);
  const [codeBundle, setCodeBundle] = useState<ExampleBundle | null>(null);
  const [codeError, setCodeError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeMeta = framework === 'vue' && meta?.vue ? meta.vue : meta?.react;
  const activeCode = framework === 'vue' && codeBundle?.vue ? codeBundle.vue : codeBundle?.react;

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
      const clamped = Math.max(220, Math.min(1100, Math.ceil(rawHeight) + 16));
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

  const previewUrl = activeMeta.previewPath;
  const standaloneUrl = previewUrl;

  const previewPanel = (
    <div className="overflow-hidden rounded-md bg-dads-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dads-gray-200 pb-3">
        <div className="flex items-center gap-1.5" role="group" aria-label="表示幅の切り替え">
          <Button
            variant={viewport === 'full' ? 'solid-fill' : 'outline'}
            size="xs"
            aria-pressed={viewport === 'full'}
            className="gap-1 px-2.5"
            onClick={() => setViewport('full')}
          >
            <Monitor className="size-3.5" aria-hidden="true" />
            <span>100%</span>
          </Button>
          <Button
            variant={viewport === 'tablet' ? 'solid-fill' : 'outline'}
            size="xs"
            aria-pressed={viewport === 'tablet'}
            className="gap-1 px-2.5"
            onClick={() => setViewport('tablet')}
          >
            <Tablet className="size-3.5" aria-hidden="true" />
            <span>768px</span>
          </Button>
          <Button
            variant={viewport === 'mobile' ? 'solid-fill' : 'outline'}
            size="xs"
            aria-pressed={viewport === 'mobile'}
            className="gap-1 px-2.5"
            onClick={() => setViewport('mobile')}
          >
            <Smartphone className="size-3.5" aria-hidden="true" />
            <span>320px</span>
          </Button>
        </div>
        <UtilityLink
          href={standaloneUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs"
        >
          単体ページで開く
        </UtilityLink>
      </div>
      <div className="mt-3 flex justify-center overflow-x-auto rounded-md bg-dads-gray-50 p-3 sm:p-4">
        <div
          className="w-full overflow-hidden rounded-md border border-dads-gray-200 bg-dads-white transition-[max-width] duration-150"
          style={{ maxWidth: VIEWPORT_WIDTHS[viewport] }}
        >
          <iframe
            ref={iframeRef}
            key={`${id}-${framework}`}
            src={previewUrl}
            title={`${label}（${framework === 'react' ? 'React' : 'Vue'}）のライブプレビュー`}
            className="block w-full border-0 bg-dads-white"
            style={{ height: `${height}px` }}
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );

  const codePanel = (
    <div className="relative overflow-hidden rounded-md border border-dads-gray-200 bg-dads-gray-50">
      <div className="flex items-center justify-between border-b border-dads-gray-200 bg-dads-white px-4 py-2">
        <span className="font-mono text-xs text-dads-gray-700">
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
    <section aria-label={`${label} のプレビューとコード`} className="my-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2" role="group" aria-label="フレームワーク切り替え">
          {hasReact && (
            <Button
              variant={framework === 'react' ? 'solid-fill' : 'outline'}
              size="sm"
              aria-pressed={framework === 'react'}
              onClick={() => setFramework('react')}
            >
              React
            </Button>
          )}
          {hasVue && (
            <Button
              variant={framework === 'vue' ? 'solid-fill' : 'outline'}
              size="sm"
              aria-pressed={framework === 'vue'}
              onClick={() => setFramework('vue')}
            >
              Vue
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ChipLabel variant="outlined" color="gray">
            iframe 隔離プレビュー
          </ChipLabel>
        </div>
      </div>

      <Tab
        mode="application"
        label={`${label} の表示モード`}
        defaultValue="preview"
        items={[
          { value: 'preview', label: 'プレビュー', panel: previewPanel },
          { value: 'code', label: 'コード', panel: codePanel },
        ]}
      />
    </section>
  );
}
