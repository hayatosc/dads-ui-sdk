<script setup lang="ts">
import { shallowRef, useId } from 'vue';
import HamburgerMenuButton from '@dads-ui/vue/hamburger-menu-button';

const desktopExpanded = shallowRef(false);
const mobileJaExpanded = shallowRef(false);
const mobileEnExpanded = shallowRef(false);
const textOpen = shallowRef(false);
const textClose = shallowRef(true);
const textEn = shallowRef(false);
const iconOpen = shallowRef(false);
const iconClose = shallowRef(true);

const desktopId = useId();
const mobileJaId = useId();
const mobileEnId = useId();
const textOpenId = useId();
const textCloseId = useId();
const textEnId = useId();
const disabledTextId = useId();
const iconOpenId = useId();
const iconCloseId = useId();
const disabledIconId = useId();
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">デスクトップ・モバイル共通</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton v-model:expanded="desktopExpanded" :controls="desktopId" />
        <span :id="desktopId" class="text-sm text-dads-gray-700">
          現在の状態：{{ desktopExpanded ? '開いています' : '閉じています' }}
        </span>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">モバイル用コンパクト</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton v-model:expanded="mobileJaExpanded" compact :controls="mobileJaId" />
        <span :id="mobileJaId" class="text-sm text-dads-gray-700">
          現在の状態：{{ mobileJaExpanded ? '開いています' : '閉じています' }}
        </span>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">モバイル用コンパクト・英語ラベル</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton
          v-model:expanded="mobileEnExpanded"
          compact
          label="MENU"
          close-label="CLOSE"
          :controls="mobileEnId"
        />
        <span :id="mobileEnId" class="text-sm text-dads-gray-700">
          State: {{ mobileEnExpanded ? 'Expanded' : 'Collapsed' }}
        </span>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">標準テキストボタン</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton v-model:expanded="textOpen" :controls="textOpenId" />
        <HamburgerMenuButton v-model:expanded="textClose" :controls="textCloseId" />
        <HamburgerMenuButton
          v-model:expanded="textEn"
          label="Menu"
          close-label="Close"
          :controls="textEnId"
        />
        <HamburgerMenuButton :expanded="false" :controls="disabledTextId" aria-disabled="true" />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">アイコンボタン</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton v-model:expanded="iconOpen" compact :controls="iconOpenId" />
        <HamburgerMenuButton v-model:expanded="iconClose" compact :controls="iconCloseId" />
        <HamburgerMenuButton
          :expanded="false"
          compact
          :controls="disabledIconId"
          aria-disabled="true"
        />
      </div>
    </section>
  </div>
</template>
