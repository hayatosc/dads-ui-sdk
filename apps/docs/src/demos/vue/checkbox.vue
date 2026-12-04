<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import Checkbox, { CheckboxGroup } from '@dads-ui/vue/checkbox';

const notificationOptions = [
  { id: 'email', label: 'メール通知' },
  { id: 'sms', label: 'SMS通知' },
  { id: 'portal', label: 'マイナポータル通知' },
] as const;

const agreed = shallowRef(false);
const certificates = shallowRef<string[]>(['residence']);
const notifications = shallowRef<string[]>(['email']);

const allSelected = computed(() => notifications.value.length === notificationOptions.length);
const isIndeterminate = computed(() => notifications.value.length > 0 && !allSelected.value);

function toggleAll(checked: boolean) {
  notifications.value = checked ? notificationOptions.map((item) => item.id) : [];
}
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">サイズ一覧</h2>
      <div class="flex flex-wrap items-center gap-6">
        <Checkbox size="sm" label="Small" default-checked />
        <Checkbox size="md" label="Medium" default-checked />
        <Checkbox size="lg" label="Large" default-checked />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">単体</h2>
      <Checkbox v-model="agreed" label="利用規約および個人情報の取り扱いに同意する" />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">グループ（縦並び）</h2>
      <CheckboxGroup label="申請する証明書" support-text="必要な証明書をすべて選択してください。">
        <Checkbox v-model="certificates" label="住民票の写し" value="residence" />
        <Checkbox v-model="certificates" label="課税証明書" value="tax" />
        <Checkbox v-model="certificates" label="納税証明書" value="tax-payment" />
      </CheckboxGroup>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">不確定状態</h2>
      <CheckboxGroup
        label="通知の受け取り設定"
        support-text="親のチェックボックスで一括選択・解除ができます。"
      >
        <Checkbox
          label="すべての通知を受け取る"
          :model-value="allSelected"
          :indeterminate="isIndeterminate"
          @update:model-value="toggleAll"
        />
        <Checkbox
          v-for="item in notificationOptions"
          :key="item.id"
          v-model="notifications"
          :label="item.label"
          :value="item.id"
        />
      </CheckboxGroup>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">エラー状態</h2>
      <CheckboxGroup
        label="本人確認書類の提示"
        support-text="いずれか 1 つ以上を選択してください。"
        error-text="本人確認書類を 1 つ以上選択してください。"
      >
        <Checkbox label="マイナンバーカード" value="mynumber" />
        <Checkbox label="運転免許証" value="license" />
        <Checkbox label="パスポート" value="passport" />
      </CheckboxGroup>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効状態</h2>
      <CheckboxGroup
        label="手続きオプション（変更不可）"
        support-text="現在の申請条件では変更できません。"
      >
        <Checkbox label="郵送による受け取り（受付終了）" aria-disabled="true" />
        <Checkbox label="オンライン申請（標準適用）" default-checked aria-disabled="true" />
        <Checkbox label="一部対象のみ適用" indeterminate aria-disabled="true" />
      </CheckboxGroup>
    </section>
  </div>
</template>
