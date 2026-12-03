'use client';

import { useId, useState } from 'react';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';

export default function HamburgerMenuButtonExample() {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <div className="space-y-4">
      <HamburgerMenuButton
        expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      />
      <nav hidden={!expanded} id={id} aria-label="ページ内メニュー">
        <a href="#reception-hours" className="underline">
          受付時間へ
        </a>
      </nav>
      <section id="reception-hours">
        <h2 className="font-bold">受付時間</h2>
        <p>平日 午前9時から午後5時まで</p>
      </section>
    </div>
  );
}
