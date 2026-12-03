'use client';

import { useState } from 'react';
import { ResourceList, ResourceListItem } from '@dads-ui/react/resource-list';

export default function ResourceListExample() {
  const [chosen, setChosen] = useState(false);
  const [formChosen, setFormChosen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  return (
    <>
      <h2 id="resources">資料一覧</h2>
      <ResourceList aria-labelledby="resources">
        <ResourceListItem
          title="手続きの流れ"
          headingAs="h3"
          href="#procedure"
          interaction="whole"
          label={<span className={String.raw`in-[.dads-resource-list\_\_label]:m-8`}>ガイド</span>}
        >
          転入時の手順を確認できます。
        </ResourceListItem>
      </ResourceList>
      <fieldset>
        <legend>印刷する資料</legend>
        <ResourceList>
          <ResourceListItem
            title="持ち物チェックリスト"
            variant="frame"
            interaction="whole"
            selection={{
              type: 'checkbox',
              checked: chosen,
              onChange: (event) => setChosen(event.currentTarget.checked),
            }}
          >
            必要な書類を一覧にしています。
          </ResourceListItem>
          <ResourceListItem
            title="窓口案内図"
            variant="frame"
            interaction="whole"
            selection={{ type: 'checkbox', disabled: true }}
          >
            改訂中のため選択できません。
          </ResourceListItem>
          <ResourceListItem
            title="転入届"
            variant="frame"
            interaction="inline"
            subLabel="JP202609APPLICATION0001234587120009876543"
            selection={{
              type: 'checkbox',
              checked: formChosen,
              onChange: (event) => setFormChosen(event.currentTarget.checked),
            }}
            action={{
              label: showDetails ? '転入届の詳細を閉じる' : '転入届の詳細を見る',
              icon: 'ⓘ',
              onClick: () => setShowDetails(!showDetails),
            }}
          >
            窓口に提出する様式です。{showDetails && 'A4判・全2ページ'}
          </ResourceListItem>
        </ResourceList>
      </fieldset>
      <p role="status">印刷対象：{Number(chosen) + Number(formChosen)}件</p>
      <section id="procedure" tabIndex={-1}>
        <h2>転入時の手順</h2>
        <p>必要書類を用意し、受付にお越しください。</p>
      </section>
    </>
  );
}
