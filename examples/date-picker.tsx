'use client';

import { useState } from 'react';
import { Calendar, DatePicker } from '@dads-ui/react/date-picker';
import { Select } from '@dads-ui/react/select';

export default function DatePickerExample() {
  const [unspecified, setUnspecified] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [layout, setLayout] = useState<'consolidated' | 'separated'>('consolidated');
  const [manual, setManual] = useState('');
  return (
    <div className="space-y-8">
      <form
        aria-label="来庁希望日の指定"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const date = new FormData(e.currentTarget).get('visit');
          setConfirmation(typeof date === 'string' ? date : '指定しない');
        }}
      >
        <label>
          <input
            type="checkbox"
            checked={unspecified}
            onChange={(e) => {
              setUnspecified(e.currentTarget.checked);
              setConfirmation('');
            }}
          />{' '}
          希望日を指定しない
        </label>
        <DatePicker
          withCalendar
          disabled={unspecified}
          label="来庁希望日（必須）"
          name="visit"
          defaultValue="2026-10-16"
          required
          description="例：2026年10月16日。直接入力するか、カレンダーから選択してください。"
          onValueChange={() => setConfirmation('')}
        />
        <button className="underline" type="submit">
          希望日を確認
        </button>
        <p aria-live="polite">{confirmation && `来庁希望日：${confirmation}`}</p>
      </form>
      <form
        aria-labelledby="manual-date-heading"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const date = new FormData(e.currentTarget).get('manual');
          setManual(typeof date === 'string' ? date : '');
        }}
      >
        <h2 id="manual-date-heading" className="font-bold">
          カレンダーなしの日付入力
        </h2>
        <Select
          label="入力欄の形式"
          blockSize="sm"
          value={layout}
          onChange={(e) =>
            setLayout(e.currentTarget.value === 'separated' ? 'separated' : 'consolidated')
          }
        >
          <option value="consolidated">統合型</option>
          <option value="separated">分割型</option>
        </Select>
        <DatePicker
          layout={layout}
          label="対象日"
          name="manual"
          description="年・月・日を直接入力してください。"
          onValueChange={() => setManual('')}
        />
        <button className="underline" type="submit">
          対象日を確認
        </button>
        <output aria-label="送信した対象日">{manual}</output>
      </form>
      <section>
        <h2 className="mb-2 font-bold">単体のカレンダー</h2>
        <Calendar label="予約日の選択" value={selected} onValueChange={setSelected} />
        <p>
          選択中の日付：<output aria-label="選択中の日付">{selected ?? '未選択'}</output>
        </p>
      </section>
    </div>
  );
}
