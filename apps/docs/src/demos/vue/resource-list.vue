<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { ResourceList, ResourceListItem } from '@dads-ui/vue/resource-list';

const deliveryLabels: Record<string, string> = {
  counter: '窓口での受け取り',
  mail: '郵送での受け取り',
  convenience: 'コンビニ交付',
};

const checkedChecklist = shallowRef(true);
const checkedMoveIn = shallowRef(false);
const deliveryMethod = shallowRef('counter');

const selectedDocCount = computed(
  () => Number(checkedChecklist.value) + Number(checkedMoveIn.value),
);
const selectedDeliveryLabel = computed(() => deliveryLabels[deliveryMethod.value] ?? '');
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">基本</h2>
      <ResourceList aria-label="受付窓口の概要">
        <ResourceListItem title="市民課 住民登録担当" heading-as="h3">
          <template #label>本庁舎1階</template>
          <template #subLabel>平日 8:30〜17:15</template>
          <p>転入届・転出届・住民票の写しの交付を取り扱っています。</p>
        </ResourceListItem>
      </ResourceList>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">リンク付き</h2>
      <ResourceList aria-label="手続き案内一覧">
        <ResourceListItem
          title="転入届の手続き案内"
          heading-as="h3"
          variant="frame"
          href="#move-in"
          interaction="whole"
        >
          <template #icon>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M6 2h8l5 5v15H6V2zm7 1.5V8h4.5L13 3.5zM8 11h8v1.5H8V11zm0 3.5h8V16H8v-1.5zm0 3.5h5v1.5H8V18z"
              />
            </svg>
          </template>
          <template #label>オンライン予約対応</template>
          <template #subLabel>所要時間 約15分</template>
          <p>他の市区町村から引っ越してきた際に必要な持ち物と手順を確認できます。</p>
        </ResourceListItem>
        <ResourceListItem
          title="住民票の写し請求書"
          heading-as="h3"
          variant="frame"
          href="#resident-record"
          interaction="whole"
        >
          <template #icon>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M6 2h8l5 5v15H6V2zm7 1.5V8h4.5L13 3.5zM8 11h8v1.5H8V11zm0 3.5h8V16H8v-1.5zm0 3.5h5v1.5H8V18z"
              />
            </svg>
          </template>
          <template #label>証明書交付</template>
          <template #subLabel>手数料 300円</template>
          <p>本人または同一世帯の方の住民票を請求できます。</p>
        </ResourceListItem>
      </ResourceList>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">チェックボックス選択</h2>
      <ResourceList aria-label="印刷する様式の選択">
        <ResourceListItem
          v-model:checked="checkedChecklist"
          title="持ち物チェックリスト"
          variant="frame"
          interaction="inline"
          :selection="{ type: 'checkbox' }"
        >
          <template #subLabel>A4・1ページ</template>
          <p>来庁前に準備する本人確認書類と通知書をまとめた一覧です。</p>
        </ResourceListItem>
        <ResourceListItem
          v-model:checked="checkedMoveIn"
          title="転入届"
          variant="frame"
          interaction="inline"
          :selection="{ type: 'checkbox' }"
        >
          <template #subLabel>様式第1号</template>
          <p>事前に印刷して記入のうえ窓口へご持参いただけます。</p>
        </ResourceListItem>
      </ResourceList>
      <p role="status">選択中の様式：{{ selectedDocCount }}件</p>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">ラジオボタン選択</h2>
      <ResourceList aria-label="証明書の受け取り方法">
        <ResourceListItem
          v-model="deliveryMethod"
          title="窓口での受け取り"
          variant="frame"
          interaction="whole"
          :selection="{ type: 'radio', name: 'delivery-method', value: 'counter' }"
        >
          <template #subLabel>手数料 300円</template>
          <p>本庁舎または各地域センターの窓口で即日受け取れます。</p>
        </ResourceListItem>
        <ResourceListItem
          v-model="deliveryMethod"
          title="郵送での受け取り"
          variant="frame"
          interaction="whole"
          :selection="{ type: 'radio', name: 'delivery-method', value: 'mail' }"
        >
          <template #subLabel>手数料 300円＋郵送料</template>
          <p>住民登録のあるご住所へ5営業日以内に発送します。</p>
        </ResourceListItem>
        <ResourceListItem
          v-model="deliveryMethod"
          title="コンビニ交付"
          variant="frame"
          interaction="whole"
          :selection="{
            type: 'radio',
            name: 'delivery-method',
            value: 'convenience',
            disabled: true,
          }"
        >
          <template #subLabel>メンテナンス中</template>
          <p>システム点検中のため一時的に選択できません。</p>
        </ResourceListItem>
      </ResourceList>
      <p role="status">選択中の受け取り方法：{{ selectedDeliveryLabel }}</p>
    </section>
  </div>
</template>
