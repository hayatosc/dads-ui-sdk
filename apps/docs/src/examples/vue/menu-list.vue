<script setup lang="ts">
import { MenuList, MenuListDisclosure, MenuListLink } from '@dads-ui/vue/menu-list';

const guide = [
  { label: '概要', href: 'https://design.digital.go.jp/dads/components/menu-list/' },
  { label: '使い方', href: 'https://design.digital.go.jp/dads/components/menu-list/usage/' },
];
</script>

<template>
  <nav aria-label="デザインシステムの資料" class="max-w-xs">
    <MenuList>
      <li>
        <MenuListLink href="?component=menu-list" aria-current="page">
          メニューリストの使用例
        </MenuListLink>
      </li>
      <MenuListDisclosure label="公式ガイド">
        <li v-for="link in guide" :key="link.href">
          <MenuListLink :href="link.href">{{ link.label }}</MenuListLink>
        </li>
      </MenuListDisclosure>
    </MenuList>
  </nav>
</template>
