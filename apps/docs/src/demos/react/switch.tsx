'use client';

import { useState } from 'react';
import { Switch, SwitchMode } from '@dads-ui/react/switch';

const textDisplayOptions = [
  { label: '通常', value: 'normal' },
  { label: 'ふりがな付き', value: 'ruby' },
] as const;

const sortOrderOptions = [
  { label: '新着順', value: 'newest' },
  { label: '更新順', value: 'updated' },
] as const;

export default function SwitchDemo() {
  const [emailNotify, setEmailNotify] = useState(true);
  const [smsNotify, setSmsNotify] = useState(false);
  const [electronicDelivery, setElectronicDelivery] = useState(false);
  const [displayMode, setDisplayMode] = useState('normal');
  const [sortOrder, setSortOrder] = useState('newest');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">オン／オフ</h2>
        <div className="space-y-4">
          <Switch
            label="メールでの申請状況通知"
            checked={emailNotify}
            onCheckedChange={setEmailNotify}
          />
          <Switch
            label="SMSでのリマインド通知"
            checked={smsNotify}
            onCheckedChange={setSmsNotify}
          />
          <Switch label="メンテナンス通知" disabled />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">ラベル・補足テキスト付き</h2>
        <div className="space-y-4">
          <Switch
            label="電子交付の受け取り設定"
            supportText="審査完了後にマイナポータルへ通知書を交付します。"
            required
            checked={electronicDelivery}
            onCheckedChange={setElectronicDelivery}
            errorText={
              electronicDelivery
                ? undefined
                : 'オンライン手続きを完了するには設定をオンにしてください。'
            }
          />
          <Switch
            label="二段階認証"
            supportText="セキュリティポリシーにより常時有効です。"
            defaultChecked
            readOnly
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">モード切替</h2>
        <div className="space-y-4">
          <SwitchMode
            label="文字表示モード"
            supportText="画面上のテキスト表示を切り替えます。"
            name="display-mode"
            options={textDisplayOptions}
            value={displayMode}
            onValueChange={setDisplayMode}
          />
          <SwitchMode
            label="一覧の並び順"
            name="sort-order"
            options={sortOrderOptions}
            value={sortOrder}
            onValueChange={setSortOrder}
          />
        </div>
      </section>
    </div>
  );
}
