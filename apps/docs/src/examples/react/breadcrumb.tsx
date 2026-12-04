import { Breadcrumb } from '@dads-ui/react/breadcrumb';

const home = { href: '?component=breadcrumb&section=home', label: '案内トップ' };
const forms = { href: '?component=breadcrumb&section=forms', label: '手続き一覧' };
const address = { href: '?component=breadcrumb', label: '転居の届出' };

function currentSection() {
  const section = new URLSearchParams(globalThis.location?.search).get('section');
  return section === 'home' ? home : section === 'forms' ? forms : address;
}

export function BreadcrumbTrail() {
  const current = currentSection();
  return (
    <Breadcrumb
      ancestors={current === home ? [] : current === forms ? [home] : [home, forms]}
      current={current.label}
    />
  );
}

export default function BreadcrumbExample() {
  const current = currentSection();
  return (
    <>
      <h2>{current.label}</h2>
      {current === address ? (
        <p>新しい住所を登録する際に必要な書類を確認できます。</p>
      ) : current === forms ? (
        <a href={address.href}>{address.label}</a>
      ) : (
        <a href={forms.href}>{forms.label}</a>
      )}
    </>
  );
}
