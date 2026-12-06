<script setup lang="ts">
import { shallowRef } from 'vue';
import { MenuListBox, MenuListBoxItem } from '@dads-ui/vue/menu-list-box';

const large = shallowRef(false);
</script>

<template>
  <div class="space-y-4">
    <MenuListBox label="表示設定" appearance="outlined">
      <MenuListBoxItem value="enlarge" :disabled="large" @select="large = true">
        文字を大きくする
      </MenuListBoxItem>
      <MenuListBoxItem value="restore" :disabled="!large" @select="large = false">
        標準に戻す
      </MenuListBoxItem>
      <MenuListBoxItem value="guide" href="#reading-guide">利用案内へ</MenuListBoxItem>
    </MenuListBox>
    <section id="reading-guide">
      <h2 class="font-bold">利用案内</h2>
      <p :data-large="large || undefined" class="text-base data-large:text-2xl">
        窓口で申請書をご提出ください。
      </p>
    </section>
  </div>
</template>
