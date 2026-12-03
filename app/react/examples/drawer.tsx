'use client';

import { useId, useState } from 'react';
import { ModalDialog } from '@dads-ui/react/modal-dialog';
import { Drawer } from '@dads-ui/react/drawer';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';
import { MenuList, MenuListLink } from '@dads-ui/react/menu-list';

export default function DrawerExample() {
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showHours, setShowHours] = useState(false);
  const id = useId();
  return (
    <div className="space-y-4">
      <HamburgerMenuButton
        label="施設案内"
        expanded={open}
        aria-controls={id}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      />
      <Drawer id={id} title="施設案内" open={open} onOpenChange={setOpen}>
        <nav aria-label="館内メニュー">
          <MenuList>
            <li>
              <MenuListLink variant="box" href="#opening-hours" onClick={() => setOpen(false)}>
                開館時間
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="box" href="#floors" onClick={() => setOpen(false)}>
                館内マップ
              </MenuListLink>
            </li>
          </MenuList>
        </nav>
        <button type="button" aria-haspopup="dialog" onClick={() => setDetailsOpen(true)}>
          利用案内を見る
        </button>
        <ModalDialog
          title="利用案内"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          actions={
            <button
              type="button"
              aria-expanded={showHours}
              onClick={() => setShowHours(!showHours)}
            >
              受付時間
            </button>
          }
        >
          <p>ご来館の際は本館の受付へお越しください。</p>
          {showHours && <p>受付は午後5時までです。</p>}
        </ModalDialog>
      </Drawer>
      <section id="opening-hours">
        <h2 className="font-bold">開館時間</h2>
        <p>午前9時から午後6時まで</p>
      </section>
      <section id="floors">
        <h2 className="font-bold">館内マップ</h2>
        <p>1階は受付、2階は閲覧室です。</p>
      </section>
    </div>
  );
}
