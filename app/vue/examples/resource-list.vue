<script setup lang="ts">
import { ref } from 'vue';
import ResourceList, { ResourceListItem } from '@dads-ui/vue/resource-list';

const checklistSelected = ref(false);
const formSelected = ref(false);
const showDetails = ref(false);
</script>

<template>
  <div class="mt-10 grid gap-6">
    <section aria-labelledby="resource-guides">
      <h2 id="resource-guides">資料一覧</h2>
      <ResourceList aria-labelledby="resource-guides">
        <ResourceListItem
          title="手続きの流れ"
          heading-as="h3"
          href="#procedure"
          interaction="whole"
        >
          <template #label
            ><span class="in-[.dads-resource-list\_\_label]:m-8">ガイド</span></template
          >
          <p>転入時の手順を確認できます。</p>
        </ResourceListItem>
        <ResourceListItem title="注意事項" heading-as="h3" href="#notes">
          <p>受付の混雑する時間帯を確認できます。</p>
        </ResourceListItem>
      </ResourceList>
    </section>
    <fieldset class="min-w-0">
      <legend>印刷する資料</legend>
      <ResourceList>
        <ResourceListItem
          v-model:checked="checklistSelected"
          title="持ち物チェックリスト"
          variant="frame"
          interaction="whole"
          :selection="{ type: 'checkbox' }"
        >
          <p>必要な書類を一覧にしています。</p>
        </ResourceListItem>
        <ResourceListItem
          title="窓口案内図"
          variant="frame"
          interaction="whole"
          :selection="{ type: 'checkbox', disabled: true }"
        >
          <p>改訂中のため選択できません。</p>
        </ResourceListItem>
        <ResourceListItem
          v-model:checked="formSelected"
          title="転入届"
          variant="frame"
          :selection="{ type: 'checkbox' }"
          :action-label="showDetails ? '転入届の詳細を閉じる' : '転入届の詳細を見る'"
          @action="showDetails = !showDetails"
        >
          <template #subLabel>JP202609APPLICATION0001234587120009876543</template>
          <template #action>ⓘ</template>
          <p>窓口に提出する様式です。</p>
          <p v-if="showDetails">A4判・全2ページ</p>
        </ResourceListItem>
      </ResourceList>
    </fieldset>
    <p role="status">印刷対象：{{ Number(checklistSelected) + Number(formSelected) }}件</p>
    <section id="procedure" tabindex="-1">
      <h2>転入時の手順</h2>
      <p>必要書類を用意し、受付にお越しください。</p>
    </section>
    <section id="notes" tabindex="-1">
      <h2>来庁時の注意事項</h2>
      <p>昼休みの時間帯は混雑することがあります。</p>
    </section>
  </div>
</template>
