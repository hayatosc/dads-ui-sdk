'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { createTabsController } from '@ui-sdk/core/tabs';
import { Input } from '@ui-sdk/react/input';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { createAgentBridge } from '@dads-ui/react/agent-bridge';
import { cn } from 'cn';

const id = 'public-guide';
const values = ['overview', 'hours'] as const;
type GuideTab = (typeof values)[number];
type GuideBridge = ReturnType<typeof createAgentBridge<GuideTab>>;
const readRequest = JSON.stringify({ id, action: 'read' });
const selectRequest = JSON.stringify({ id, action: 'select', value: 'hours' });
const tabClass = cn(
  'px-4 py-3',
  'border border-dads-gray-420',
  'aria-selected:border-t-4 aria-selected:border-t-dads-key-900 aria-selected:font-bold',
);
const buttonClass = 'min-h-11 rounded-(--dads-radius-md) border px-3';

function BrowserRegistration({ bridge }: { bridge: GuideBridge }) {
  const [status, setStatus] = useState('未登録');

  async function publish() {
    setStatus('登録中');
    const result = await bridge.registerWebMCP();
    setStatus(
      result === 'registered'
        ? '登録済み'
        : result === 'unsupported'
          ? 'このブラウザーは未対応です'
          : '登録できませんでした',
    );
  }

  return (
    <>
      <button className={buttonClass} type="button" onClick={publish}>
        ブラウザーにも公開
      </button>
      <p>ブラウザーへの公開：{status}</p>
    </>
  );
}

export default function AgentBridgeExample() {
  const [tabs] = useState(() => createTabsController<GuideTab>());
  const [bridge, setBridge] = useState<GuideBridge | null>(null);
  const [mounted, setMounted] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [request, setRequest] = useState(readRequest);
  const [reply, setReply] = useState('');

  const hoursDisabled = useRef(disabled);
  useLayoutEffect(() => {
    hoursDisabled.current = disabled;
  }, [disabled]);
  useLayoutEffect(() => () => bridge?.dispose(), [bridge]);

  function start() {
    setBridge(
      createAgentBridge({
        id,
        values,
        read: () => tabs.getValue(),
        select: (value) =>
          !(value === 'hours' && hoursDisabled.current) &&
          (tabs.getValue() === value || tabs.select(value)),
      }),
    );
  }

  function execute() {
    if (!bridge) return;
    try {
      const input: unknown = JSON.parse(request);
      setReply(JSON.stringify(bridge.tool.execute(input)));
    } catch {
      setReply('JSON の形式を確認してください。');
    }
  }

  return (
    <section aria-label="公開タブの連携" className="grid max-w-2xl gap-4">
      <h2 className="text-xl font-bold">窓口案内の公開タブ</h2>
      <p>連携で読み取り・切り替えができるのは、この案内のタブだけです。メモは公開されません。</p>
      <div className="flex flex-wrap gap-4">
        <label>
          <input
            type="checkbox"
            checked={mounted}
            onChange={(event) => setMounted(event.target.checked)}
          />{' '}
          案内を表示
        </label>
        <label>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(event) => setDisabled(event.target.checked)}
          />{' '}
          受付時間のタブを無効にする
        </label>
      </div>
      {mounted && (
        <Tabs controller={tabs} defaultValue="overview">
          <TabsList aria-label="窓口案内" className="flex flex-wrap">
            <TabsTab className={tabClass} value="overview">
              概要
            </TabsTab>
            <TabsTab className={tabClass} value="hours" disabled={disabled}>
              受付時間
            </TabsTab>
          </TabsList>
          <TabsPanel className="border p-4" value="overview">
            窓口では各種手続きをご案内します。
          </TabsPanel>
          <TabsPanel className="border p-4" value="hours">
            受付は平日の午前９時から午後５時までです。
          </TabsPanel>
        </Tabs>
      )}
      <label>
        非公開のメモ <Input className="border px-2 py-1" />
      </label>
      {!bridge ? (
        <button className={buttonClass} type="button" onClick={start}>
          アプリ内連携を開始
        </button>
      ) : (
        <>
          <fieldset className="grid min-w-0 gap-2 border p-3">
            <legend>アプリ内から試す</legend>
            <div className="flex flex-wrap gap-2">
              <button className={buttonClass} type="button" onClick={() => setRequest(readRequest)}>
                読み取り例を入力
              </button>
              <button
                className={buttonClass}
                type="button"
                onClick={() => setRequest(selectRequest)}
              >
                切り替え例を入力
              </button>
            </div>
            <label className="grid">
              要求（JSON）
              <textarea
                rows={3}
                className="border p-2"
                value={request}
                onChange={(event) => setRequest(event.target.value)}
              />
            </label>
            <button className={buttonClass} type="button" onClick={execute}>
              要求を実行
            </button>
            <output aria-label="公開された結果" className="break-all">
              {reply}
            </output>
          </fieldset>
          <BrowserRegistration bridge={bridge} />
          <button
            className={buttonClass}
            type="button"
            onClick={() => {
              bridge.dispose();
              setBridge(null);
              setReply('');
            }}
          >
            すべての連携を終了
          </button>
        </>
      )}
    </section>
  );
}
