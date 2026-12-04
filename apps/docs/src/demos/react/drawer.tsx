'use client';

import { useId, useState } from 'react';
import { Button } from '@dads-ui/react/button';
import { Drawer } from '@dads-ui/react/drawer';
import { MenuList, MenuListDisclosure, MenuListLink } from '@dads-ui/react/menu-list';

function DrawerNavigation({ onNavigate }: { onNavigate: () => void }) {
  return (
    <nav aria-label="手続きメニュー">
      <MenuList>
        <li>
          <MenuListLink variant="box" href="#residence" aria-current="page" onClick={onNavigate}>
            住民票・戸籍
          </MenuListLink>
        </li>
        <MenuListDisclosure variant="box" label="子育て・教育" defaultExpanded>
          <li>
            <MenuListLink variant="box" href="#childcare-allowance" onClick={onNavigate}>
              児童手当の申請
            </MenuListLink>
          </li>
          <li>
            <MenuListLink variant="box" href="#nursery" onClick={onNavigate}>
              保育所の利用案内
            </MenuListLink>
          </li>
        </MenuListDisclosure>
        <li>
          <MenuListLink variant="box" href="#tax" onClick={onNavigate}>
            税金・控除
          </MenuListLink>
        </li>
        <li>
          <MenuListLink variant="box" href="#disaster" onClick={onNavigate}>
            防災・安全
          </MenuListLink>
        </li>
      </MenuList>
    </nav>
  );
}

export default function DrawerDemo() {
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [fullOpen, setFullOpen] = useState(false);
  const leftId = useId();
  const rightId = useId();
  const fullId = useId();

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">左側から表示</h2>
        <Button
          variant="outline"
          aria-controls={leftId}
          aria-haspopup="dialog"
          onClick={() => setLeftOpen(true)}
        >
          左ドロワーを開く
        </Button>
        <Drawer
          id={leftId}
          placement="left"
          open={leftOpen}
          onOpenChange={setLeftOpen}
          title="手続きメニュー"
        >
          <DrawerNavigation onNavigate={() => setLeftOpen(false)} />
        </Drawer>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">右側から表示</h2>
        <Button
          variant="outline"
          aria-controls={rightId}
          aria-haspopup="dialog"
          onClick={() => setRightOpen(true)}
        >
          右ドロワーを開く
        </Button>
        <Drawer
          id={rightId}
          placement="right"
          open={rightOpen}
          onOpenChange={setRightOpen}
          title="手続きメニュー"
        >
          <DrawerNavigation onNavigate={() => setRightOpen(false)} />
        </Drawer>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">全画面表示</h2>
        <Button
          variant="outline"
          aria-controls={fullId}
          aria-haspopup="dialog"
          onClick={() => setFullOpen(true)}
        >
          全画面ドロワーを開く
        </Button>
        <Drawer
          id={fullId}
          placement="full"
          open={fullOpen}
          onOpenChange={setFullOpen}
          title="手続きメニュー"
        >
          <DrawerNavigation onNavigate={() => setFullOpen(false)} />
        </Drawer>
      </section>
    </div>
  );
}
