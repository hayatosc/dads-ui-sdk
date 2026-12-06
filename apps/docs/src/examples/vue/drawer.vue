<script setup lang="ts">
import { shallowRef, useId } from 'vue';
import { Drawer } from '@dads-ui/vue/drawer';
import { HamburgerMenuButton } from '@dads-ui/vue/hamburger-menu-button';
import { MenuList, MenuListLink } from '@dads-ui/vue/menu-list';
import { ModalDialog } from '@dads-ui/vue/modal-dialog';

const open = shallowRef(false);
const detailsOpen = shallowRef(false);
const showHours = shallowRef(false);
const drawerId = useId();
const detailsId = useId();
const sections = [
  { id: `${drawerId}-opening-hours`, label: '開館時間', text: '午前9時から午後6時まで' },
  { id: `${drawerId}-floors`, label: '館内マップ', text: '1階は受付、2階は閲覧室です。' },
];
</script>

<template>
  <div class="space-y-4">
    <HamburgerMenuButton
      v-model:expanded="open"
      :controls="drawerId"
      label="施設案内"
      aria-haspopup="dialog"
    />
    <Drawer :id="drawerId" v-model:open="open">
      <template #title>施設案内</template>
      <nav aria-label="館内メニュー">
        <MenuList>
          <li v-for="section in sections" :key="section.id">
            <MenuListLink variant="box" :href="`#${section.id}`" @click.exact="open = false">
              {{ section.label }}
            </MenuListLink>
          </li>
        </MenuList>
      </nav>
      <button
        type="button"
        class="m-4 min-h-11 rounded-dads-4 border border-current px-4 font-bold"
        :aria-controls="detailsId"
        aria-haspopup="dialog"
        @click="detailsOpen = true"
      >
        利用案内を見る
      </button>
      <ModalDialog :id="detailsId" v-model:open="detailsOpen">
        <template #title>利用案内</template>
        <p>ご来館の際は本館の受付へお越しください。</p>
        <p v-if="showHours">受付は午後5時までです。</p>
        <template #actions>
          <button
            type="button"
            class="min-h-11 rounded-dads-4 border border-current px-4 font-bold"
            :aria-expanded="showHours"
            @click="showHours = !showHours"
          >
            受付時間
          </button>
        </template>
      </ModalDialog>
    </Drawer>
    <section v-for="section in sections" :id="section.id" :key="section.id" tabindex="-1">
      <h2 class="font-bold">{{ section.label }}</h2>
      <p>{{ section.text }}</p>
    </section>
  </div>
</template>
