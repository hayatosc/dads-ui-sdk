'use client';

import { useState } from 'react';
import { Radio, RadioGroup } from '@dads-ui/react/radio';

export default function RadioExample() {
  const [attempted, setAttempted] = useState(false);
  const [method, setMethod] = useState('');
  return (
    <form
      aria-label="受け取り設定"
      className="grid justify-items-start gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <RadioGroup
        label="書類の受け取り方法（必須）"
        supportText="いずれか1つを選んでください。"
        errorText={attempted && !method ? '受け取り方法を選択してください。' : undefined}
      >
        <Radio
          label="郵送"
          name="method"
          value="mail"
          required
          checked={method === 'mail'}
          onChange={() => setMethod('mail')}
          onInvalid={() => setAttempted(true)}
        />
        <Radio
          label="窓口"
          name="method"
          value="counter"
          required
          checked={method === 'counter'}
          onChange={() => setMethod('counter')}
          onInvalid={() => setAttempted(true)}
        />
        <Radio label="宅配（受付終了）" name="method" value="delivery" disabled />
      </RadioGroup>
      <button type="submit" className="underline" onClick={() => setAttempted(true)}>
        選択内容を確認
      </button>
      {attempted && method && <output>受け取り方法：{method === 'mail' ? '郵送' : '窓口'}</output>}
    </form>
  );
}
