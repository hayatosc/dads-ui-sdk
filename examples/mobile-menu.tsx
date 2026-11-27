'use client';

import { useSyncExternalStore } from 'react';
import { MobileMenu } from '@dads-ui/react/mobile-menu';

function subscribeToHashChange(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}

export default function MobileMenuExample() {
  const hash = useSyncExternalStore(
    subscribeToHashChange,
    () => location.hash,
    () => '',
  );
  const items = [
    {
      id: 'services',
      label: '窓口サービス',
      links: [
        {
          id: 'certificates',
          label: '証明書の発行',
          href: '#certificates',
          current: hash === '#certificates',
        },
        { id: 'moving', label: '引越しの届出', href: '#moving', current: hash === '#moving' },
      ],
    },
    { id: 'access', label: '交通アクセス', href: '#access', current: hash === '#access' },
  ];
  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-2 font-bold">階層を移動する例</h2>
        <MobileMenu label="手続きメニュー" items={items} />
      </section>
      <section>
        <h2 className="mb-2 font-bold">項目を展開する例</h2>
        <MobileMenu label="案内メニュー" items={items} mode="inline" placement="left" />
      </section>
      <section id="certificates">
        <h2 className="font-bold">証明書の発行</h2>
        <p>本人確認書類を持参してください。</p>
      </section>
      <section id="moving">
        <h2 className="font-bold">引越しの届出</h2>
        <p>受付は本館1階の住民窓口です。</p>
      </section>
      <section id="access">
        <h2 className="font-bold">交通アクセス</h2>
        <p>中央駅から徒歩5分です。</p>
      </section>
    </div>
  );
}
