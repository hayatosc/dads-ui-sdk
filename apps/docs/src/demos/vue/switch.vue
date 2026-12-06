<script setup lang="ts">
import { shallowRef } from 'vue';
import { Switch, SwitchMode } from '@dads-ui/vue/switch';

const textDisplayOptions = [
  { label: '通常', value: 'normal' },
  { label: 'ふりがな付き', value: 'ruby' },
] as const;

const sortOrderOptions = [
  { label: '新着順', value: 'newest' },
  { label: '更新順', value: 'updated' },
] as const;

const emailNotify = shallowRef(true);
const smsNotify = shallowRef(false);
const electronicDelivery = shallowRef(false);
const displayMode = shallowRef('normal');
const sortOrder = shallowRef('newest');
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">オン／オフ</h2>
      <div class="space-y-4">
        <Switch v-model="emailNotify" label="メールでの申請状況通知" />
        <Switch v-model="smsNotify" label="SMSでのリマインド通知" />
        <Switch label="メンテナンス通知" disabled />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">ラベル・補足テキスト付き</h2>
      <div class="space-y-4">
        <Switch
          v-model="electronicDelivery"
          label="電子交付の受け取り設定"
          support-text="審査完了後にマイナポータルへ通知書を交付します。"
          required
          :error-text="
            electronicDelivery
              ? undefined
              : 'オンライン手続きを完了するには設定をオンにしてください。'
          "
        />
        <Switch
          label="二段階認証"
          support-text="セキュリティポリシーにより常時有効です。"
          default-checked
          readonly
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">モード切替</h2>
      <div class="space-y-4">
        <SwitchMode
          v-model="displayMode"
          label="文字表示モード"
          support-text="画面上のテキスト表示を切り替えます。"
          name="display-mode"
          :options="textDisplayOptions"
        />
        <SwitchMode
          v-model="sortOrder"
          label="一覧の並び順"
          name="sort-order"
          :options="sortOrderOptions"
        />
      </div>
    </section>
  </div>
</template>
