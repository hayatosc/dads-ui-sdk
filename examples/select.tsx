'use client';

import { useState } from 'react';
import { Select } from '@dads-ui/react/select';

export default function SelectExample() {
  const [region, setRegion] = useState('');
  const [touched, setTouched] = useState(false);
  return (
    <form
      aria-label="窓口の地域"
      className="grid gap-6"
      onSubmit={(event) => event.preventDefault()}
    >
      <Select
        label="都道府県"
        supportText="お住まいの地域を選んでください。"
        required
        value={region}
        name="prefecture"
        onChange={(event) => setRegion(event.target.value)}
        onBlur={() => setTouched(true)}
        errorText={touched && !region ? '都道府県を選択してください。' : undefined}
      >
        <option value="">選択してください</option>
        <optgroup label="関東">
          <option value="tokyo">東京都</option>
          <option value="kanagawa">神奈川県</option>
        </optgroup>
        <optgroup label="近畿">
          <option value="kyoto">京都府</option>
          <option value="osaka" disabled>
            大阪府（受付終了）
          </option>
        </optgroup>
      </Select>
      <Select
        label="相談方法"
        supportText="現在、相談の受付を休止しています。"
        name="consultation"
        blockSize="md"
        defaultValue="counter"
        disabled
      >
        <option value="counter">窓口</option>
        <option value="online">オンライン</option>
      </Select>
    </form>
  );
}
