'use client';

import { useState } from 'react';
import { Select } from '@dads-ui/react/select';

export default function SelectDemo() {
  const [municipality, setMunicipality] = useState('');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">サイズ一覧</h2>
        <div className="max-w-sm space-y-4">
          <Select label="申請区分" blockSize="lg" name="select-lg" defaultValue="new">
            <option value="new">新規申請</option>
            <option value="renew">更新申請</option>
            <option value="change">変更届</option>
          </Select>
          <Select label="受付窓口" blockSize="md" name="select-md" defaultValue="main">
            <option value="main">本庁舎</option>
            <option value="east">東出張所</option>
            <option value="west">西出張所</option>
          </Select>
          <Select label="表示件数" blockSize="sm" name="select-sm" defaultValue="20">
            <option value="10">10件</option>
            <option value="20">20件</option>
            <option value="50">50件</option>
          </Select>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">ラベル・必須・サポートテキスト</h2>
        <div className="max-w-sm">
          <Select
            label="申請先自治体"
            name="municipality"
            required
            supportText="現在お住まいの自治体を選択してください。"
            value={municipality}
            onChange={(event) => setMunicipality(event.currentTarget.value)}
          >
            <option value="">選択してください</option>
            <option value="chiyoda">東京都千代田区</option>
            <option value="chuo">東京都中央区</option>
            <option value="minato">東京都港区</option>
            <option value="shinjuku">東京都新宿区</option>
            <option value="shibuya">東京都渋谷区</option>
          </Select>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">グループ化</h2>
        <div className="max-w-sm">
          <Select
            label="申請する手続き"
            name="procedure-group"
            supportText="分類ごとに手続きを選択できます。"
            defaultValue="residence"
          >
            <optgroup label="戸籍・住民票">
              <option value="residence">住民票の写し交付申請</option>
              <option value="family-register">戸籍謄本・抄本の請求</option>
              <option value="move-in">転入届</option>
            </optgroup>
            <optgroup label="税務・証明書">
              <option value="tax">課税証明書の発行</option>
              <option value="tax-payment">納税証明書の発行</option>
            </optgroup>
            <optgroup label="子育て・福祉">
              <option value="child-allowance">児童手当の認定請求</option>
              <option value="nursery">保育施設の利用申込</option>
            </optgroup>
          </Select>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">エラー状態</h2>
        <div className="max-w-sm">
          <Select
            label="受け取り希望窓口"
            name="office-error"
            required
            errorText="受け取り希望窓口を選択してください。"
            defaultValue=""
          >
            <option value="">選択してください</option>
            <option value="main">本庁舎 1階 市民窓口</option>
            <option value="north">北支所 窓口</option>
            <option value="south">南支所 窓口</option>
          </Select>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">無効状態</h2>
        <div className="max-w-sm space-y-4">
          <Select label="対象年度" name="year-disabled" disabled defaultValue="2026">
            <option value="2025">2025年度</option>
            <option value="2026">2026年度</option>
          </Select>
          <Select
            label="申請種別"
            name="type-aria-disabled"
            aria-disabled="true"
            defaultValue="online"
            supportText="変更はできませんが、フォーカスして内容を確認できます。"
          >
            <option value="online">オンライン申請</option>
            <option value="mail">郵送申請</option>
          </Select>
        </div>
      </section>
    </div>
  );
}
