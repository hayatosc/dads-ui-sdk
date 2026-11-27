import { useState } from 'react';
import { Calendar, DatePicker } from '@dads-ui/react/date-picker';

export default function DatePickerFixture() {
  const [min, setMin] = useState('2026-10-01');
  const [readOnly, setReadOnly] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [changes, setChanges] = useState<(string | null)[]>([]);
  return (
    <>
      <button onClick={() => setMin('2026-11-01')}>翌月以降に制限</button>
      <button onClick={() => setReadOnly(!readOnly)}>読み取り専用を切り替え</button>
      <button onClick={() => setDisabled(!disabled)}>無効を切り替え</button>
      <form>
        <DatePicker
          withCalendar
          label="希望日"
          name="visit"
          layout="separated"
          min={min}
          defaultValue="2026-10-16"
          required
          readOnly={readOnly}
          disabled={disabled}
          onValueChange={(next) => setChanges((history) => [...history, next])}
        />
        <button type="reset">リセット</button>
      </form>
      <Calendar
        label="範囲つきカレンダー"
        disabled={disabled}
        min="2026-10-01"
        max="2026-10-31"
        defaultValue="2026-10-16"
      />
      <output aria-label="変更履歴">{JSON.stringify(changes)}</output>
    </>
  );
}
