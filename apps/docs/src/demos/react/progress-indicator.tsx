'use client';

import { useEffect, useState } from 'react';
import { Button } from '@dads-ui/react/button';
import { ProgressIndicator } from '@dads-ui/react/progress-indicator';

const steps = [null, 20, 45, 70, 90, 100] as const;

export default function ProgressIndicatorDemo() {
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= steps.length) {
          setRunning(false);
          setCompleted(true);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => clearInterval(timer);
  }, [running]);

  const startDemo = () => {
    setCompleted(false);
    setStepIndex(0);
    setRunning(true);
  };

  const resetDemo = () => {
    setRunning(false);
    setCompleted(false);
    setStepIndex(0);
  };

  const currentValue = steps[stepIndex] ?? null;

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">スピナー（ループ・不確定）</h2>
        <div className="flex flex-wrap items-center gap-8">
          <ProgressIndicator kind="spinner" layout="stacked" label="読み込み中" />
          <ProgressIndicator kind="spinner" layout="inlined" label="読み込み中" />
          <ProgressIndicator kind="spinner" layout="stacked-underlay" label="読み込み中" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">スピナー（進捗率あり）</h2>
        <div className="flex flex-wrap items-center gap-8">
          <ProgressIndicator kind="spinner" layout="stacked" label="書類を送信中" value={65} />
          <ProgressIndicator kind="spinner" layout="inlined" label="書類を送信中" value={65} />
          <ProgressIndicator
            kind="spinner"
            layout="stacked-underlay"
            label="書類を送信中"
            value={65}
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">リニア（ループ・不確定）</h2>
        <div className="flex flex-wrap items-center gap-8">
          <ProgressIndicator kind="linear" layout="stacked" label="データを取得中" />
          <ProgressIndicator kind="linear" layout="inlined" label="データを取得中" />
          <ProgressIndicator kind="linear" layout="stacked-underlay" label="データを取得中" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">リニア（進捗率あり）</h2>
        <div className="flex flex-wrap items-center gap-8">
          <ProgressIndicator kind="linear" layout="stacked" label="PDF を生成中" value={65} />
          <ProgressIndicator kind="linear" layout="inlined" label="PDF を生成中" value={65} />
          <ProgressIndicator
            kind="linear"
            layout="stacked-underlay"
            label="PDF を生成中"
            value={65}
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">静的インジケーター</h2>
        <div className="flex flex-wrap items-center gap-8">
          <ProgressIndicator kind="static" layout="stacked" label="処理をお待ちください" />
          <ProgressIndicator kind="static" layout="inlined" label="処理をお待ちください" />
          <ProgressIndicator kind="static" layout="stacked-underlay" label="処理をお待ちください" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">インタラクティブデモ</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="solid-fill" size="sm" aria-disabled={running} onClick={startDemo}>
            読み込みを開始
          </Button>
          <Button variant="outline" size="sm" onClick={resetDemo}>
            リセット
          </Button>
        </div>
        <div className="space-y-4">
          <ProgressIndicator
            id="interactive-progress"
            kind="linear"
            layout="stacked-underlay"
            intent="explicit"
            active={running}
            value={currentValue}
            label="申請データを送信中"
          />
          {completed && (
            <p className="text-sm text-dads-gray-700">申請データの送信が完了しました。</p>
          )}
        </div>
      </section>
    </div>
  );
}
