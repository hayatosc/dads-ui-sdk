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

const visibilityOptions = [
  { label: '非公開', value: 'private' },
  { label: '公開', value: 'public' },
] as const;

export default function SwitchDemo() {
  const [emailNotify, setEmailNotify] = useState(true);
  const [smsNotify, setSmsNotify] = useState(false);
  const [electronicDelivery, setElectronicDelivery] = useState(false);
  const [displayMode, setDisplayMode] = useState('normal');
  const [sortOrder, setSortOrder] = useState('newest');
  const [visibility, setVisibility] = useState('private');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">オン／オフスイッチ</h2>
        <div className="space-y-4">
          <Switch
            label="メールでの申請状況通知"
            supportText="審査状況が更新された際にメールでお知らせします。"
            checked={emailNotify}
            onCheckedChange={setEmailNotify}
          />
          <Switch
            label="SMSでのリマインド通知"
            supportText="来庁予約日の前日にSMSで通知します。"
            checked={smsNotify}
            onCheckedChange={setSmsNotify}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">必須・エラー状態</h2>
        <Switch
          label="電子交付の受け取り設定"
          required
          checked={electronicDelivery}
          onCheckedChange={setElectronicDelivery}
          errorText={
            electronicDelivery
              ? undefined
              : 'オンライン手続きを完了するには設定をオンにしてください。'
          }
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">読み取り専用・無効状態</h2>
        <div className="space-y-4">
          <Switch
            label="二段階認証"
            supportText="セキュリティポリシーにより常時有効です。"
            defaultChecked
            readOnly
          />
          <Switch label="メンテナンス通知（無効・オフ）" disabled />
          <Switch label="システム重要通知（無効・オン）" defaultChecked disabled />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">モード切替スイッチ</h2>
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
          <SwitchMode
            label="公開範囲（無効）"
            name="visibility"
            options={visibilityOptions}
            value={visibility}
            onValueChange={setVisibility}
            disabled
          />
        </div>
      </section>
    </div>
  );
}
