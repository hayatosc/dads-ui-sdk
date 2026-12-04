'use client';

import { useId, useState } from 'react';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';

export default function HamburgerMenuButtonDemo() {
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const [mobileJaExpanded, setMobileJaExpanded] = useState(false);
  const [mobileEnExpanded, setMobileEnExpanded] = useState(false);
  const [textOpen, setTextOpen] = useState(false);
  const [textClose, setTextClose] = useState(true);
  const [textEn, setTextEn] = useState(false);
  const [iconOpen, setIconOpen] = useState(false);
  const [iconClose, setIconClose] = useState(true);

  const desktopId = useId();
  const mobileJaId = useId();
  const mobileEnId = useId();
  const textOpenId = useId();
  const textCloseId = useId();
  const textEnId = useId();
  const iconOpenId = useId();
  const iconCloseId = useId();

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">デスクトップ・モバイル共通</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton
            expanded={desktopExpanded}
            aria-controls={desktopId}
            onClick={() => setDesktopExpanded((prev) => !prev)}
          />
          <span id={desktopId} className="text-sm text-dads-gray-700">
            現在の状態：{desktopExpanded ? '開いています' : '閉じています'}
          </span>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">モバイル用コンパクト</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton
            compact
            expanded={mobileJaExpanded}
            aria-controls={mobileJaId}
            onClick={() => setMobileJaExpanded((prev) => !prev)}
          />
          <span id={mobileJaId} className="text-sm text-dads-gray-700">
            現在の状態：{mobileJaExpanded ? '開いています' : '閉じています'}
          </span>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">モバイル用コンパクト・英語ラベル</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton
            compact
            label="MENU"
            closeLabel="CLOSE"
            expanded={mobileEnExpanded}
            aria-controls={mobileEnId}
            onClick={() => setMobileEnExpanded((prev) => !prev)}
          />
          <span id={mobileEnId} className="text-sm text-dads-gray-700">
            State: {mobileEnExpanded ? 'Expanded' : 'Collapsed'}
          </span>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">標準テキストボタン</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton
            expanded={textOpen}
            aria-controls={textOpenId}
            onClick={() => setTextOpen((prev) => !prev)}
          />
          <HamburgerMenuButton
            expanded={textClose}
            aria-controls={textCloseId}
            onClick={() => setTextClose((prev) => !prev)}
          />
          <HamburgerMenuButton
            label="Menu"
            closeLabel="Close"
            expanded={textEn}
            aria-controls={textEnId}
            onClick={() => setTextEn((prev) => !prev)}
          />
          <HamburgerMenuButton expanded={false} aria-disabled="true" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">アイコンボタン</h2>
        <div className="flex flex-wrap items-center gap-4">
          <HamburgerMenuButton
            compact
            expanded={iconOpen}
            aria-controls={iconOpenId}
            onClick={() => setIconOpen((prev) => !prev)}
          />
          <HamburgerMenuButton
            compact
            expanded={iconClose}
            aria-controls={iconCloseId}
            onClick={() => setIconClose((prev) => !prev)}
          />
          <HamburgerMenuButton compact expanded={false} aria-disabled="true" />
        </div>
      </section>
    </div>
  );
}
