<script setup lang="ts">
import { useId } from 'vue';
import { ChipLabel } from '@dads-ui/vue/chip-label';
import { NoticeBlock } from '@dads-ui/vue/notice-block';

const titleId = useId();
const phoneId = useId();
const exampleId = useId();
</script>

<template>
  <section :aria-labelledby="titleId" class="mt-10 grid max-w-xl gap-4">
    <h2 :id="titleId" class="text-2xl font-bold">連絡先の記入</h2>
    <div class="grid justify-items-start gap-1">
      <label :for="phoneId">電話番号</label>
      <input
        :id="phoneId"
        type="tel"
        autocomplete="tel"
        :aria-describedby="exampleId"
        class="rounded-dads-8 border border-dads-gray-600 bg-dads-white px-3 py-2"
      />
    </div>
    <NoticeBlock heading-as="h3" variant="fill-solid" color="light-blue">
      <template #heading>
        <ChipLabel variant="outlined" color="light-blue">補足</ChipLabel>
        記入例
      </template>
      <p :id="exampleId">例：03-1234-5678</p>
      <details>
        <summary>内線がある場合の例</summary>
        <p>03-1234-5678（内線123）</p>
      </details>
    </NoticeBlock>
  </section>
</template>
