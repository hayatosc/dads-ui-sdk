import { Tab } from '@dads-ui/react/tab';

const pages = [
  {
    value: 'overview',
    label: '申請の概要',
    href: '?component=tab&section=overview',
    description: '申請できる手続きを案内します。',
  },
  {
    value: 'documents',
    label: '必要書類',
    href: '?component=tab&section=documents',
    description: '本人確認書類を用意してください。',
  },
] as const;

export default function Example() {
  const section = new URLSearchParams(location.search).get('section');
  const currentPage = pages.find((page) => page.value === section) ?? pages[0];
  return (
    <>
      <Tab
        label="手続きの流れ"
        items={[
          { value: 'before', label: '申請前', panel: <p>申請内容を確認します。</p> },
          { value: 'after', label: '申請後', panel: <p>受付番号を保管してください。</p> },
        ]}
      />
      <h2>施設情報</h2>
      <Tab
        mode="application"
        label="施設情報"
        items={[
          {
            value: 'hours',
            label: '開館時間',
            panel: <p>火曜日から日曜日の午前九時に開館します。</p>,
          },
          { value: 'access', label: '交通案内', panel: <p>中央駅の東口から徒歩五分です。</p> },
          { value: 'events', label: '催し（準備中）', panel: null, disabled: true },
        ]}
      />
      <h2>館内案内</h2>
      <Tab
        mode="application"
        label="館内案内"
        position="left"
        activation="manual"
        items={[
          { value: 'floor1', label: '一階', panel: <p>受付と閲覧席があります。</p> },
          { value: 'floor2', label: '二階', panel: <p>静かな学習室があります。</p> },
        ]}
      />
      <h2>案内ページ</h2>
      <Tab mode="links" label="案内ページ" currentValue={currentPage.value} items={pages} />
      <h3>{currentPage.label}</h3>
      <p>{currentPage.description}</p>
    </>
  );
}
