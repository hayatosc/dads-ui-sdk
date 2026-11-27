'use client';

import { useState } from 'react';
import { Switch, SwitchMode } from '@dads-ui/react/switch';

export default function SwitchExample() {
  const [furigana, setFurigana] = useState(false);
  const [mode, setMode] = useState('short');
  return (
    <form aria-label="表示設定" className="grid gap-6" onSubmit={(event) => event.preventDefault()}>
      <Switch
        label="ふりがな表示"
        supportText="見出しのふりがなの表示を切り替えます。"
        name="furigana"
        value="visible"
        checked={furigana}
        onCheckedChange={setFurigana}
      />
      <SwitchMode
        label="説明の長さ"
        name="description"
        value={mode}
        onValueChange={setMode}
        options={[
          { label: '短い', value: 'short' },
          { label: '詳しい', value: 'full' },
        ]}
      />
      <section>
        <h2>
          {furigana ? (
            <ruby>
              申請<rt>しんせい</rt>
            </ruby>
          ) : (
            '申請'
          )}
        </h2>
        <p>
          {mode === 'short'
            ? '書類を提出します。'
            : '必要な書類をそろえて、窓口または郵送で提出します。'}
        </p>
      </section>
    </form>
  );
}
