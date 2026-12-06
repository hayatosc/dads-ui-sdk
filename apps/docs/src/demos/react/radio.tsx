'use client';

import { useState } from 'react';
import { Radio, RadioGroup } from '@dads-ui/react/radio';

export default function RadioDemo() {
  const [sizeChoice, setSizeChoice] = useState('md');
  const [method, setMethod] = useState('mail');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">サイズ</h2>
        <div className="flex flex-wrap items-center gap-6">
          <Radio
            size="sm"
            label="小サイズ"
            name="radio-size"
            value="sm"
            checked={sizeChoice === 'sm'}
            onChange={() => setSizeChoice('sm')}
          />
          <Radio
            size="md"
            label="中サイズ"
            name="radio-size"
            value="md"
            checked={sizeChoice === 'md'}
            onChange={() => setSizeChoice('md')}
          />
          <Radio
            size="lg"
            label="大サイズ"
            name="radio-size"
            value="lg"
            checked={sizeChoice === 'lg'}
            onChange={() => setSizeChoice('lg')}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">選択肢グループ</h2>
        <RadioGroup
          label="証明書の受け取り方法"
          supportText="ご希望の受け取り方法を 1 つ選択してください。"
        >
          <Radio
            label="郵送で受け取る"
            name="delivery-method"
            value="mail"
            checked={method === 'mail'}
            onChange={() => setMethod('mail')}
          />
          <Radio
            label="窓口で受け取る"
            name="delivery-method"
            value="counter"
            checked={method === 'counter'}
            onChange={() => setMethod('counter')}
          />
          <Radio
            label="オンラインで交付を受ける"
            name="delivery-method"
            value="online"
            checked={method === 'online'}
            onChange={() => setMethod('online')}
          />
        </RadioGroup>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">エラー状態</h2>
        <RadioGroup
          label="本人確認の方法"
          supportText="いずれか 1 つを選択してください。"
          errorText="本人確認の方法を選択してください。"
        >
          <Radio
            label="マイナンバーカードによる公的個人認証"
            name="verification-error"
            value="mynumber"
          />
          <Radio label="窓口での身分証明書提示" name="verification-error" value="counter" />
        </RadioGroup>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">無効状態</h2>
        <RadioGroup
          label="手数料の納付方法"
          supportText="現在はクレジットカード決済のみ利用可能です。"
        >
          <Radio
            label="クレジットカード決済"
            name="payment-disabled"
            value="card"
            defaultChecked
            aria-disabled="true"
          />
          <Radio
            label="窓口での現金納付"
            name="payment-disabled"
            value="cash"
            aria-disabled="true"
          />
          <Radio label="収入証紙による納付" name="payment-disabled" value="stamp" disabled />
        </RadioGroup>
      </section>
    </div>
  );
}
