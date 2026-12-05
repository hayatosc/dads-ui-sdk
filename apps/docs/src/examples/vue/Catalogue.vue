<script setup lang="ts">
import { shallowRef } from 'vue';
import { Button as DadsButton, ButtonLink as DadsButtonLink } from '@dads-ui/vue/button';
import { Combobox as DadsCombobox } from '@dads-ui/vue/combobox';

const offices = ['札幌', '東京', '大阪', '福岡'];
const office = shallowRef<string | null>(null);
const savedOffice = shallowRef<string | null>(null);
</script>

<template>
  <section aria-labelledby="vue-office-title" class="space-y-4">
    <h2 id="vue-office-title" class="text-xl font-bold">相談窓口の選択</h2>
    <p>Vue 版のコンボボックスとボタンを使って、相談窓口を選んで保存できます。</p>
    <form class="mt-4 grid justify-items-start gap-5" @submit.prevent="savedOffice = office">
      <DadsCombobox
        v-model="office"
        name="office"
        mode="selection"
        label="窓口（必須）"
        :options="offices"
        required
      />
      <DadsButton type="submit">窓口を保存</DadsButton>
      <output>{{
        savedOffice ? `保存した窓口：${savedOffice}` : '窓口はまだ保存されていません。'
      }}</output>
      <DadsButtonLink href="#office-notes" variant="text" size="sm">保存について</DadsButtonLink>
      <p id="office-notes">選んだ窓口はこのページにだけ保存されます。</p>
    </form>
  </section>
</template>
