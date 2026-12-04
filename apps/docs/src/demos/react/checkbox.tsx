'use client';

import { useState } from 'react';
import { Checkbox, CheckboxGroup } from '@dads-ui/react/checkbox';

const notificationOptions = [
  { id: 'email', label: 'メール通知' },
  { id: 'sms', label: 'SMS通知' },
  { id: 'portal', label: 'マイナポータル通知' },
] as const;

export default function CheckboxDemo() {
  const [agreed, setAgreed] = useState(false);
  const [certificates, setCertificates] = useState<string[]>(['residence']);
  const [notifications, setNotifications] = useState<string[]>(['email']);

  const allSelected = notifications.length === notificationOptions.length;
  const isIndeterminate = notifications.length > 0 && !allSelected;

  function toggleCertificate(id: string) {
    setCertificates((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleNotification(id: string) {
    setNotifications((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">サイズ一覧</h2>
        <div className="flex flex-wrap items-center gap-6">
          <Checkbox size="sm" label="Small" defaultChecked />
          <Checkbox size="md" label="Medium" defaultChecked />
          <Checkbox size="lg" label="Large" defaultChecked />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">単体</h2>
        <Checkbox
          label="利用規約および個人情報の取り扱いに同意する"
          checked={agreed}
          onChange={(event) => setAgreed(event.currentTarget.checked)}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">グループ（縦並び）</h2>
        <CheckboxGroup label="申請する証明書" supportText="必要な証明書をすべて選択してください。">
          <Checkbox
            label="住民票の写し"
            value="residence"
            checked={certificates.includes('residence')}
            onChange={() => toggleCertificate('residence')}
          />
          <Checkbox
            label="課税証明書"
            value="tax"
            checked={certificates.includes('tax')}
            onChange={() => toggleCertificate('tax')}
          />
          <Checkbox
            label="納税証明書"
            value="tax-payment"
            checked={certificates.includes('tax-payment')}
            onChange={() => toggleCertificate('tax-payment')}
          />
        </CheckboxGroup>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">不確定状態</h2>
        <CheckboxGroup
          label="通知の受け取り設定"
          supportText="親のチェックボックスで一括選択・解除ができます。"
        >
          <Checkbox
            label="すべての通知を受け取る"
            checked={allSelected}
            indeterminate={isIndeterminate}
            onChange={() =>
              setNotifications(allSelected ? [] : notificationOptions.map((item) => item.id))
            }
          />
          {notificationOptions.map((item) => (
            <Checkbox
              key={item.id}
              label={item.label}
              value={item.id}
              checked={notifications.includes(item.id)}
              onChange={() => toggleNotification(item.id)}
            />
          ))}
        </CheckboxGroup>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">エラー状態</h2>
        <CheckboxGroup
          label="本人確認書類の提示"
          supportText="いずれか 1 つ以上を選択してください。"
          errorText="本人確認書類を 1 つ以上選択してください。"
        >
          <Checkbox label="マイナンバーカード" value="mynumber" />
          <Checkbox label="運転免許証" value="license" />
          <Checkbox label="パスポート" value="passport" />
        </CheckboxGroup>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">無効状態</h2>
        <CheckboxGroup
          label="手続きオプション（変更不可）"
          supportText="現在の申請条件では変更できません。"
        >
          <Checkbox label="郵送による受け取り（受付終了）" aria-disabled="true" />
          <Checkbox label="オンライン申請（標準適用）" defaultChecked aria-disabled="true" />
          <Checkbox label="一部対象のみ適用" indeterminate aria-disabled="true" />
        </CheckboxGroup>
      </section>
    </div>
  );
}
