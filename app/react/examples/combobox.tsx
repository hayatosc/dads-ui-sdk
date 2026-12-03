'use client';

import { useState } from 'react';
import { Combobox } from '@dads-ui/react/combobox';

export default function ComboboxExample() {
  const [result, setResult] = useState('');
  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const office = data.get('office');
        const purpose = data.get('purpose');
        setResult(
          `${typeof office === 'string' && office ? office : '未選択'}／${typeof purpose === 'string' && purpose ? purpose : '未入力'}`,
        );
      }}
    >
      <Combobox
        mode="selection"
        label="受付窓口"
        name="office"
        description="候補から選んでください。"
        options={['札幌窓口', '東京窓口', '大阪窓口']}
      />
      <Combobox
        mode="suggestion"
        label="相談内容"
        name="purpose"
        description="候補にない内容も入力できます。"
        options={['子育て支援', '介護支援', '住まいの相談']}
      />
      <button type="submit" className="underline">
        入力内容を確認
      </button>
      <p role="status">{result}</p>
    </form>
  );
}
