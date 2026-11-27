'use client';

import { useState } from 'react';
import { InputText } from '@dads-ui/react/input-text';

export default function InputTextExample() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [valid, setValid] = useState(false);
  return (
    <form aria-label="連絡先" className="grid gap-6" onSubmit={(event) => event.preventDefault()}>
      <InputText
        type="email"
        label="メールアドレス"
        supportText="申請内容の控えを受け取るアドレスです。"
        name="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setValid(event.target.validity.valid);
        }}
        onBlur={() => setTouched(true)}
        errorText={touched && !valid ? 'メールアドレスを正しい形式で入力してください。' : undefined}
      />
      <InputText
        label="受付番号"
        supportText="受付時に発行されるため変更できません。"
        name="receipt"
        blockSize="md"
        defaultValue="A-102"
        readOnly
      />
      <InputText
        label="代理人の連絡先"
        supportText="本人による申請では使用しません。"
        name="representative"
        blockSize="md"
        defaultValue="office@example.jp"
        type="email"
        disabled
      />
    </form>
  );
}
