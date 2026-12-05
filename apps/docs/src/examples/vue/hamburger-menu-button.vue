<script setup lang="ts">
import { ref, useId } from 'vue';
import { HamburgerMenuButton } from '@dads-ui/vue/hamburger-menu-button';

const expanded = ref(false);
const menuId = useId();
const hoursId = useId();
</script>

<template>
  <div class="space-y-4">
    <HamburgerMenuButton v-model:expanded="expanded" :controls="menuId" />
    <nav :id="menuId" :hidden="!expanded" aria-label="ページ内メニュー">
      <a :href="`#${hoursId}`" class="underline">受付時間へ</a>
    </nav>
    <section :id="hoursId">
      <h2 class="font-bold">受付時間</h2>
      <p>平日 午前9時から午後5時まで</p>
    </section>
  </div>
</template>
