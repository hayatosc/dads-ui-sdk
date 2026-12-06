'use client';

import { useState } from 'react';
import { Button } from '@dads-ui/react/button';
import { DatePicker } from '@dads-ui/react/date-picker';

export default function DatePickerDemo() {
  const [validationMessage, setValidationMessage] = useState('');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">統合型・カレンダー付き</h2>
        <DatePicker
          layout="consolidated"
          withCalendar
          label="来庁希望日"
          name="visit-date"
          defaultValue="2026-10-16"
          description="直接入力するか、カレンダーから選択してください。"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">分割型・カレンダー付き</h2>
        <DatePicker
          layout="separated"
          withCalendar
          label="証明書の発行希望日"
          name="issue-date"
          description="年・月・日を直接入力するか、カレンダーから選択してください。"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">エラー状態</h2>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get('reservation-date');
            setValidationMessage(typeof value === 'string' && value ? `予約希望日：${value}` : '');
          }}
        >
          <DatePicker
            withCalendar
            required
            min="2026-04-01"
            max="2027-03-31"
            label="予約希望日"
            name="reservation-date"
            description="2026年4月1日〜2027年3月31日の日付を入力してください。未入力や範囲外のまま検証するとエラーが表示されます。"
            onValueChange={() => setValidationMessage('')}
          />
          <Button type="submit" variant="outline" size="sm">
            入力を検証
          </Button>
          {validationMessage && (
            <p className="text-sm text-solid-gray-700" role="status">
              {validationMessage}
            </p>
          )}
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">読み取り専用・無効</h2>
        <div className="space-y-4">
          <DatePicker
            withCalendar
            readOnly
            label="申請受付日"
            name="accepted-date"
            defaultValue="2026-04-01"
            description="受付完了後は変更できません。"
          />
          <DatePicker
            withCalendar
            disabled
            label="交付予定日"
            name="disabled-date"
            defaultValue="2026-05-01"
          />
        </div>
      </section>
    </div>
  );
}
