import { BottomNavigation } from '@dads-ui/react/bottom-navigation';

const pages = [
  {
    label: 'お知らせ',
    href: '?component=bottom-navigation',
    description: '窓口からのお知らせを掲載します。',
  },
  {
    label: '受付時間',
    href: '?component=bottom-navigation&section=hours',
    description: '平日午前9時から午後5時まで受け付けています。',
  },
];
export default function BottomNavigationExample() {
  const current =
    pages[new URLSearchParams(globalThis.location?.search).get('section') === 'hours' ? 1 : 0];
  if (!current) return null;
  return (
    <>
      <p>
        この非推奨のナビゲーションは既存画面の保守用です。新規の画面では上部のナビゲーションを使用してください。
      </p>
      <h2>{current.label}</h2>
      <p>{current.description}</p>
      <BottomNavigation label="既存サイトのメニュー" items={pages} currentHref={current.href} />
    </>
  );
}
