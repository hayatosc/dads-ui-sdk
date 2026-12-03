'use client';

import { useState } from 'react';
import { MenuListBox, MenuListBoxItem } from '@dads-ui/react/menu-list-box';

export default function MenuListBoxExample() {
  const [large, setLarge] = useState(false);
  return (
    <div className="space-y-4">
      <MenuListBox label="表示設定" appearance="outlined">
        <MenuListBoxItem value="enlarge" disabled={large} onSelect={() => setLarge(true)}>
          文字を大きくする
        </MenuListBoxItem>
        <MenuListBoxItem value="restore" disabled={!large} onSelect={() => setLarge(false)}>
          標準に戻す
        </MenuListBoxItem>
        <MenuListBoxItem value="guide" href="#reading-guide">
          利用案内へ
        </MenuListBoxItem>
      </MenuListBox>
      <section id="reading-guide">
        <h2 className="font-bold">利用案内</h2>
        <p data-large={large || undefined} className="text-base data-large:text-2xl">
          窓口で申請書をご提出ください。
        </p>
      </section>
    </div>
  );
}
