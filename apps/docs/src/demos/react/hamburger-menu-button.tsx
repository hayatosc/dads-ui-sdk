'use client';

import { useId, useState } from 'react';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';

export default function HamburgerMenuButtonDemo() {
  const [textExpanded, setTextExpanded] = useState(false);
  const [iconExpanded, setIconExpanded] = useState(false);

  const textId = useId();
  const iconId = useId();

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">テキストボタン</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton
            expanded={textExpanded}
            aria-controls={textId}
            onClick={() => setTextExpanded((prev) => !prev)}
          />
          <span id={textId} className="text-sm text-solid-gray-700">
            現在の状態：{textExpanded ? '開いています' : '閉じています'}
          </span>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">アイコンボタン</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton
            compact
            expanded={iconExpanded}
            aria-controls={iconId}
            onClick={() => setIconExpanded((prev) => !prev)}
          />
          <span id={iconId} className="text-sm text-solid-gray-700">
            現在の状態：{iconExpanded ? '開いています' : '閉じています'}
          </span>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">無効状態</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton expanded={false} aria-disabled="true" />
          <HamburgerMenuButton compact expanded={false} aria-disabled="true" />
        </div>
      </section>
    </div>
  );
}
