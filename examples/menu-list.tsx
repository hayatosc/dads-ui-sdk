import { MenuList, MenuListDisclosure, MenuListLink } from '@dads-ui/react/menu-list';

export default function MenuListExample() {
  return (
    <nav aria-label="デザインシステムの資料" className="max-w-xs">
      <MenuList>
        <li>
          <MenuListLink href="?component=menu-list" aria-current="page">
            メニューリストの使用例
          </MenuListLink>
        </li>
        <MenuListDisclosure label="公式ガイド">
          <li>
            <MenuListLink href="https://design.digital.go.jp/dads/components/menu-list/">
              概要
            </MenuListLink>
          </li>
          <li>
            <MenuListLink href="https://design.digital.go.jp/dads/components/menu-list/usage/">
              使い方
            </MenuListLink>
          </li>
        </MenuListDisclosure>
      </MenuList>
    </nav>
  );
}
