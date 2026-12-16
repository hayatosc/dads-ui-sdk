import { Breadcrumb } from '@dads-ui/react/breadcrumb';

const plainAncestors = [
  { href: '#home', label: 'ホーム' },
  { href: '#life', label: 'くらし・手続き' },
  { href: '#residence', label: '住民票・戸籍' },
];

const homeIconAncestors = [
  {
    href: '#home',
    label: (
      <>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4 21V9l8-6 8 6v12h-6v-7h-4v7H4Z" />
        </svg>{' '}
        ホーム
      </>
    ),
  },
  { href: '#life', label: 'くらし・手続き' },
  { href: '#residence', label: '住民票・戸籍' },
];

export default function BreadcrumbDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">基本</h2>
        <Breadcrumb
          ancestors={plainAncestors}
          current="住民票の写しの請求"
          label="現在位置（基本）"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">現在位置ラベル表示</h2>
        <Breadcrumb
          ancestors={plainAncestors}
          current="住民票の写しの請求"
          label="現在位置"
          showLabel
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">ホームアイコン付き</h2>
        <Breadcrumb
          ancestors={homeIconAncestors}
          current="住民票の写しの請求"
          label="現在位置（ホームアイコン付き）"
        />
      </section>
    </div>
  );
}
