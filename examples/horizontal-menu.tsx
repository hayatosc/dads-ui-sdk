import { HorizontalMenu } from '@dads-ui/react/horizontal-menu';

const home = { label: '利用案内', href: '?component=horizontal-menu' };
const forms = { label: '申請書の一覧', href: '?component=horizontal-menu&section=forms' };
const desks = { label: '相談窓口', href: '?component=horizontal-menu&section=desks' };

export default function HorizontalMenuExample() {
  const section = new URLSearchParams(globalThis.location?.search).get('section');
  const current = section === 'forms' ? forms : section === 'desks' ? desks : home;
  return (
    <>
      <HorizontalMenu
        label="サイト内メニュー"
        currentHref={current.href}
        items={[home, { id: 'services', label: '手続き', links: [forms, desks] }]}
      />
      <h2>{current.label}</h2>
      <p>
        {current === forms
          ? '窓口で受け取れる申請書をご案内します。'
          : current === desks
            ? '各種手続きについては総合窓口でご相談ください。'
            : 'メニューから目的の手続きを選べます。'}
      </p>
    </>
  );
}
