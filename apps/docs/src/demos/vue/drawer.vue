<script setup lang="ts">
import { shallowRef, useId } from 'vue';
import DadsButton from '@dads-ui/vue/button';
import Drawer from '@dads-ui/vue/drawer';
import MenuList, { MenuListDisclosure, MenuListLink } from '@dads-ui/vue/menu-list';

const leftOpen = shallowRef(false);
const rightOpen = shallowRef(false);
const fullOpen = shallowRef(false);
const leftId = useId();
const rightId = useId();
const fullId = useId();
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">左側から表示</h2>
      <DadsButton
        variant="outline"
        :aria-controls="leftId"
        aria-haspopup="dialog"
        @click="leftOpen = true"
      >
        左ドロワーを開く
      </DadsButton>
      <Drawer :id="leftId" v-model:open="leftOpen" placement="left">
        <template #title>手続きメニュー</template>
        <nav aria-label="手続きメニュー">
          <MenuList>
            <li>
              <MenuListLink
                variant="box"
                href="#residence"
                aria-current="page"
                @click="leftOpen = false"
              >
                住民票・戸籍
              </MenuListLink>
            </li>
            <MenuListDisclosure variant="box" label="子育て・教育" default-expanded>
              <li>
                <MenuListLink variant="box" href="#childcare-allowance" @click="leftOpen = false">
                  児童手当の申請
                </MenuListLink>
              </li>
              <li>
                <MenuListLink variant="box" href="#nursery" @click="leftOpen = false">
                  保育所の利用案内
                </MenuListLink>
              </li>
            </MenuListDisclosure>
            <li>
              <MenuListLink variant="box" href="#tax" @click="leftOpen = false">
                税金・控除
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="box" href="#disaster" @click="leftOpen = false">
                防災・安全
              </MenuListLink>
            </li>
          </MenuList>
        </nav>
      </Drawer>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">右側から表示</h2>
      <DadsButton
        variant="outline"
        :aria-controls="rightId"
        aria-haspopup="dialog"
        @click="rightOpen = true"
      >
        右ドロワーを開く
      </DadsButton>
      <Drawer :id="rightId" v-model:open="rightOpen" placement="right">
        <template #title>手続きメニュー</template>
        <nav aria-label="手続きメニュー">
          <MenuList>
            <li>
              <MenuListLink
                variant="box"
                href="#residence"
                aria-current="page"
                @click="rightOpen = false"
              >
                住民票・戸籍
              </MenuListLink>
            </li>
            <MenuListDisclosure variant="box" label="子育て・教育" default-expanded>
              <li>
                <MenuListLink variant="box" href="#childcare-allowance" @click="rightOpen = false">
                  児童手当の申請
                </MenuListLink>
              </li>
              <li>
                <MenuListLink variant="box" href="#nursery" @click="rightOpen = false">
                  保育所の利用案内
                </MenuListLink>
              </li>
            </MenuListDisclosure>
            <li>
              <MenuListLink variant="box" href="#tax" @click="rightOpen = false">
                税金・控除
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="box" href="#disaster" @click="rightOpen = false">
                防災・安全
              </MenuListLink>
            </li>
          </MenuList>
        </nav>
      </Drawer>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">全画面表示</h2>
      <DadsButton
        variant="outline"
        :aria-controls="fullId"
        aria-haspopup="dialog"
        @click="fullOpen = true"
      >
        全画面ドロワーを開く
      </DadsButton>
      <Drawer :id="fullId" v-model:open="fullOpen" placement="full">
        <template #title>手続きメニュー</template>
        <nav aria-label="手続きメニュー">
          <MenuList>
            <li>
              <MenuListLink
                variant="box"
                href="#residence"
                aria-current="page"
                @click="fullOpen = false"
              >
                住民票・戸籍
              </MenuListLink>
            </li>
            <MenuListDisclosure variant="box" label="子育て・教育" default-expanded>
              <li>
                <MenuListLink variant="box" href="#childcare-allowance" @click="fullOpen = false">
                  児童手当の申請
                </MenuListLink>
              </li>
              <li>
                <MenuListLink variant="box" href="#nursery" @click="fullOpen = false">
                  保育所の利用案内
                </MenuListLink>
              </li>
            </MenuListDisclosure>
            <li>
              <MenuListLink variant="box" href="#tax" @click="fullOpen = false">
                税金・控除
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="box" href="#disaster" @click="fullOpen = false">
                防災・安全
              </MenuListLink>
            </li>
          </MenuList>
        </nav>
      </Drawer>
    </section>
  </div>
</template>
