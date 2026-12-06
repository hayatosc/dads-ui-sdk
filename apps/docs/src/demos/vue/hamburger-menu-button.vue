<script setup lang="ts">
import { shallowRef, useId } from 'vue';
import { HamburgerMenuButton } from '@dads-ui/vue/hamburger-menu-button';

const textExpanded = shallowRef(false);
const iconExpanded = shallowRef(false);

const textId = useId();
const iconId = useId();
const disabledTextId = useId();
const disabledIconId = useId();
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">テキストボタン</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton v-model:expanded="textExpanded" :controls="textId" />
        <span :id="textId" class="text-sm text-solid-gray-700">
          現在の状態：{{ textExpanded ? '開いています' : '閉じています' }}
        </span>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">アイコンボタン</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton v-model:expanded="iconExpanded" compact :controls="iconId" />
        <span :id="iconId" class="text-sm text-solid-gray-700">
          現在の状態：{{ iconExpanded ? '開いています' : '閉じています' }}
        </span>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">無効状態</h2>
      <div class="flex flex-wrap items-center gap-4">
        <HamburgerMenuButton :expanded="false" :controls="disabledTextId" aria-disabled="true" />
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
