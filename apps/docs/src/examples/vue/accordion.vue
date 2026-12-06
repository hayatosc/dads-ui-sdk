<script setup lang="ts">
import { Accordion } from '@dads-ui/vue/accordion';
</script>

<template>
  <section aria-label="図書館の利用案内" class="mt-10">
    <Accordion back-link-label="「図書館カードを作るには」の先頭へ戻る">
      <template #summary>図書館カードを作るには</template>
      <p>住所のわかる本人確認書類を持って、貸出カウンターへお越しください。</p>
    </Accordion>
    <Accordion>
      <template #summary>本を返すには</template>
      <p>開館中はカウンターへ、閉館後は入口の返却ポストへお返しください。</p>
    </Accordion>
  </section>
</template>
