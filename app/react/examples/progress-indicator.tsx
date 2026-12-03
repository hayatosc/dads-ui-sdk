'use client';

import { useEffect, useState } from 'react';
import { ProgressIndicator } from '@dads-ui/react/progress-indicator';

const readings = [null, 10, 20, 30, 40, 50, 99.6, 99.8, 99.9, 100];

export default function ProgressIndicatorExample() {
  const [reading, setReading] = useState('99.6');
  const [step, setStep] = useState(0);
  const active = step > 0 && step <= readings.length;
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setStep((previous) => previous + 1), 800);
    return () => clearInterval(timer);
  }, [active]);
  return (
    <section>
      <h2>読み込み進捗のデモ</h2>
      <figure>
        <figcaption>
          小数の進捗率は表示上のみ四捨五入します。空欄にすると進捗率は不明になります。
        </figcaption>
        <label>
          進捗率（%）
          <input
            type="number"
            step="any"
            value={reading}
            onChange={(event) => setReading(event.currentTarget.value)}
          />
        </label>
        <ProgressIndicator
          intent="passive"
          label="資料の準備中"
          value={reading === '' ? null : Number(reading)}
        />
      </figure>
      <p>8秒間の読み込みを再現します。</p>
      <button type="button" disabled={active} onClick={() => setStep(1)}>
        読み込みを試す
      </button>
      <ProgressIndicator
        id="preview-progress"
        label="読み込み中"
        active={active}
        intent="explicit"
        kind="linear"
        layout="stacked-underlay"
        value={readings[step - 1] ?? null}
      />
      <div aria-busy={active} aria-describedby={active ? 'preview-progress' : undefined}>
        {step > readings.length && <p>デモが終了しました。</p>}
      </div>
    </section>
  );
}
