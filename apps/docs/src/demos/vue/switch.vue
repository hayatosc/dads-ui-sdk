<script setup lang="ts">
import { shallowRef } from 'vue';
import Switch, { SwitchMode } from '@dads-ui/vue/switch';

const textDisplayOptions = [
  { label: '通常', value: 'normal' },
  { label: 'ふりがな付き', value: 'ruby' },
] as const;

const sortOrderOptions = [
  { label: '新着順', value: 'newest' },
  { label: '更新順', value: 'updated' },
] as const;

const visibilityOptions = [
  { label: '非公開', value: 'private' },
  { label: '公開', value: 'public' },
] as const;

const emailNotify = shallowRef(true);
const smsNotify = shallowRef(false);
const electronicDelivery = shallowRef(false);
const displayMode = shallowRef('normal');
const sortOrder = shallowRef('newest');
const visibility = shallowRef('private');
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">オン／オフスイッチ</h2>
      <div class="space-y-4">
        <Switch
          v-model="emailNotify"
          label="メールでの申請状況通知"
          support-text="審査状況が更新された際にメールでお知らせします。"
        />
        <Switch
          v-model="smsNotify"
          label="SMSでのリマインド通知"
          support-text="来庁予約日の前日にSMSで通知します。"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">必須・エラー状態</h2>
      <Switch
        v-model="electronicDelivery"
        label="電子交付の受け取り設定"
        required
        :error-text="
          electronicDelivery
            ? undefined
            : 'オンライン手続きを完了するには設定をオンにしてください。'
        "
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">読み取り専用・無効状態</h2>
      <div class="space-y-4">
        <Switch
          label="二段階認証"
          support-text="セキュリティポリシーにより常時有効です。"
          default-checked
          readonly
        />
        <Switch label="メンテナンス通知（無効・オフ）" disabled />
        <Switch label="システム重要通知（無効・オン）" default-checked disabled />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">モード切替スイッチ</h2>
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
        <SwitchMode
          v-model="visibility"
          label="公開範囲（無効）"
          name="visibility"
          :options="visibilityOptions"
          disabled
        />
      </div>
    </section>
  </div>
</template>
