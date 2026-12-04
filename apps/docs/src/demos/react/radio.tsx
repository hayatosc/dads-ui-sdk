'use client';

import { useState } from 'react';
import { Radio, RadioGroup } from '@dads-ui/react/radio';

export default function RadioDemo() {
  const [sizeChoice, setSizeChoice] = useState('md');
  const [applicantType, setApplicantType] = useState('individual');
  const [method, setMethod] = useState('mail');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">サイズ一覧</h2>
        <div className="flex flex-wrap items-center gap-6">
          <Radio
            size="sm"
            label="Small"
            name="radio-size"
            value="sm"
            checked={sizeChoice === 'sm'}
            onChange={() => setSizeChoice('sm')}
          />
          <Radio
            size="md"
            label="Medium"
            name="radio-size"
            value="md"
            checked={sizeChoice === 'md'}
            onChange={() => setSizeChoice('md')}
          />
          <Radio
            size="lg"
            label="Large"
            name="radio-size"
            value="lg"
            checked={sizeChoice === 'lg'}
            onChange={() => setSizeChoice('lg')}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">単体</h2>
        <div className="flex flex-wrap items-center gap-6">
          <Radio
            label="個人として申請する"
            name="applicant-type"
            value="individual"
            checked={applicantType === 'individual'}
            onChange={() => setApplicantType('individual')}
          />
          <Radio
            label="法人として申請する"
            name="applicant-type"
            value="corporation"
            checked={applicantType === 'corporation'}
            onChange={() => setApplicantType('corporation')}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">グループ（縦並び）</h2>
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
        <h2 className="text-base font-bold text-dads-gray-800">エラー状態</h2>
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
        <h2 className="text-base font-bold text-dads-gray-800">無効状態</h2>
        <RadioGroup
          label="手数料の納付方法"
          supportText="現在はクレジットカード決済のみ利用可能です。"
        >
          <Radio
            label="クレジットカード決済（選択済み・変更不可）"
            name="payment-disabled"
            value="card"
            defaultChecked
            aria-disabled="true"
          />
          <Radio
            label="窓口での現金納付（受付停止中）"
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
