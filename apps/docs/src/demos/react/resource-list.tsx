'use client';

import { useState } from 'react';
import { ResourceList, ResourceListItem } from '@dads-ui/react/resource-list';

function DocumentIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 2h8l5 5v15H6V2zm7 1.5V8h4.5L13 3.5zM8 11h8v1.5H8V11zm0 3.5h8V16H8v-1.5zm0 3.5h5v1.5H8V18z" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
  );
}

const deliveryLabels: Record<string, string> = {
  counter: '窓口での受け取り',
  mail: '郵送での受け取り',
  convenience: 'コンビニ交付',
};

export default function ResourceListDemo() {
  const [inlineDetailOpen, setInlineDetailOpen] = useState(false);
  const [checkedChecklist, setCheckedChecklist] = useState(true);
  const [checkedMoveIn, setCheckedMoveIn] = useState(false);
  const [showFormNote, setShowFormNote] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState('counter');

  const selectedDocCount = Number(checkedChecklist) + Number(checkedMoveIn);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">プレーン（リンクなし）</h2>
        <ResourceList aria-label="受付窓口の概要">
          <ResourceListItem
            title="市民課 住民登録担当"
            headingAs="h3"
            label="本庁舎1階"
            subLabel="平日 8:30〜17:15"
          >
            <p>転入届・転出届・住民票の写しの交付を取り扱っています。</p>
          </ResourceListItem>
        </ResourceList>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          プレーン・タイトルリンク（インライン）
        </h2>
        <ResourceList aria-label="インラインリンク付き手続き一覧">
          <ResourceListItem
            title="住民票の写し交付申請書"
            headingAs="h3"
            href="#resident-record"
            interaction="inline"
            label="様式第1号"
            subLabel="PDF 148KB"
            action={{
              label: inlineDetailOpen
                ? '住民票の写し交付申請書の補足を閉じる'
                : '住民票の写し交付申請書の補足を表示',
              icon: <MoreIcon />,
              onClick: () => setInlineDetailOpen((open) => !open),
            }}
          >
            <p>
              本人または同一世帯の方の住民票を請求する様式です。
              {inlineDetailOpen && ' 代理人申請の場合は委任状を添付してください。'}
            </p>
          </ResourceListItem>
        </ResourceList>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">プレーン・全体リンク（ホール）</h2>
        <ResourceList aria-label="全体リンク付き案内一覧">
          <ResourceListItem
            title="転入届の手続き案内"
            headingAs="h3"
            variant="frame"
            href="#move-in"
            interaction="whole"
            icon={<DocumentIcon />}
            label="オンライン予約対応"
            subLabel="所要時間 約15分"
          >
            <p>他の市区町村から引っ越してきた際に必要な持ち物と手順を確認できます。</p>
          </ResourceListItem>
        </ResourceList>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          選択可能・インライン操作（チェックボックス）
        </h2>
        <ResourceList aria-label="印刷する様式の選択">
          <ResourceListItem
            title="持ち物チェックリスト"
            variant="frame"
            interaction="inline"
            subLabel="A4・1ページ"
            selection={{
              type: 'checkbox',
              checked: checkedChecklist,
              onChange: (event) => setCheckedChecklist(event.currentTarget.checked),
            }}
          >
            <p>来庁前に準備する本人確認書類と通知書をまとめた一覧です。</p>
          </ResourceListItem>
          <ResourceListItem
            title="転入届（窓口提出用）"
            variant="frame"
            interaction="inline"
            subLabel="様式ID: FORM-2026-01"
            selection={{
              type: 'checkbox',
              checked: checkedMoveIn,
              onChange: (event) => setCheckedMoveIn(event.currentTarget.checked),
            }}
            action={{
              label: showFormNote ? '転入届の記入注意を閉じる' : '転入届の記入注意を表示',
              icon: <MoreIcon />,
              onClick: () => setShowFormNote((open) => !open),
            }}
          >
            <p>
              事前に印刷して記入のうえ窓口へご持参いただけます。
              {showFormNote && ' 黒のボールペンで楷書にてご記入ください。'}
            </p>
          </ResourceListItem>
        </ResourceList>
        <p role="status">選択中の様式：{selectedDocCount}件</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          選択可能・全体操作（ラジオボタン）
        </h2>
        <ResourceList aria-label="証明書の受け取り方法">
          <ResourceListItem
            title="窓口での受け取り"
            variant="frame"
            interaction="whole"
            subLabel="手数料 300円"
            selection={{
              type: 'radio',
              name: 'delivery-method',
              value: 'counter',
              checked: deliveryMethod === 'counter',
              onChange: () => setDeliveryMethod('counter'),
            }}
          >
            <p>本庁舎または各地域センターの窓口で即日受け取れます。</p>
          </ResourceListItem>
          <ResourceListItem
            title="郵送での受け取り"
            variant="frame"
            interaction="whole"
            subLabel="手数料 300円＋郵送料"
            selection={{
              type: 'radio',
              name: 'delivery-method',
              value: 'mail',
              checked: deliveryMethod === 'mail',
              onChange: () => setDeliveryMethod('mail'),
            }}
          >
            <p>住民登録のあるご住所へ5営業日以内に発送します。</p>
          </ResourceListItem>
          <ResourceListItem
            title="コンビニ交付（現在メンテナンス中）"
            variant="frame"
            interaction="whole"
            subLabel="利用停止中"
            selection={{
              type: 'radio',
              name: 'delivery-method',
              value: 'convenience',
              checked: deliveryMethod === 'convenience',
              disabled: true,
              onChange: () => setDeliveryMethod('convenience'),
            }}
          >
            <p>システム点検中のため一時的に選択できません。</p>
          </ResourceListItem>
        </ResourceList>
        <p role="status">選択中の受け取り方法：{deliveryLabels[deliveryMethod]}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">複数項目の一覧</h2>
        <ResourceList aria-label="申請書類一覧">
          <ResourceListItem
            title="転入届"
            headingAs="h3"
            href="#doc-move-in"
            interaction="whole"
            icon={<DocumentIcon />}
            label="住民登録"
            subLabel="更新日 2026年4月1日"
          >
            <p>他の市区町村から引っ越してきたときの手続き書類です。</p>
          </ResourceListItem>
          <ResourceListItem
            title="住民票の写し請求書"
            headingAs="h3"
            href="#doc-resident"
            interaction="whole"
            icon={<DocumentIcon />}
            label="証明書交付"
            subLabel="更新日 2026年4月1日"
          >
            <p>本人または同一世帯の方の住民票を請求できます。</p>
          </ResourceListItem>
          <ResourceListItem
            title="印鑑登録申請書"
            headingAs="h3"
            href="#doc-seal"
            interaction="whole"
            icon={<DocumentIcon />}
            label="印鑑登録"
            subLabel="更新日 2026年3月15日"
          >
            <p>窓口での本人確認後に印鑑登録証を交付します。</p>
          </ResourceListItem>
        </ResourceList>
      </section>
    </div>
  );
}
