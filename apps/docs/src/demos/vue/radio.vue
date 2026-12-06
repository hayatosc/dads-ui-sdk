<script setup lang="ts">
import { shallowRef } from 'vue';
import { Radio, RadioGroup } from '@dads-ui/vue/radio';

const sizeChoice = shallowRef('md');
const method = shallowRef('mail');
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">サイズ</h2>
      <div class="flex flex-wrap items-center gap-6">
        <Radio v-model="sizeChoice" size="sm" label="小サイズ" name="radio-size" value="sm" />
        <Radio v-model="sizeChoice" size="md" label="中サイズ" name="radio-size" value="md" />
        <Radio v-model="sizeChoice" size="lg" label="大サイズ" name="radio-size" value="lg" />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">選択肢グループ</h2>
      <RadioGroup
        label="証明書の受け取り方法"
        support-text="ご希望の受け取り方法を 1 つ選択してください。"
      >
        <Radio v-model="method" label="郵送で受け取る" name="delivery-method" value="mail" />
        <Radio v-model="method" label="窓口で受け取る" name="delivery-method" value="counter" />
        <Radio
          v-model="method"
          label="オンラインで交付を受ける"
          name="delivery-method"
          value="online"
        />
      </RadioGroup>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">エラー状態</h2>
      <RadioGroup
        label="本人確認の方法"
        support-text="いずれか 1 つを選択してください。"
        error-text="本人確認の方法を選択してください。"
      >
        <Radio
          label="マイナンバーカードによる公的個人認証"
          name="verification-error"
          value="mynumber"
        />
        <Radio label="窓口での身分証明書提示" name="verification-error" value="counter" />
      </RadioGroup>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">無効状態</h2>
      <RadioGroup
        label="手数料の納付方法"
        support-text="現在はクレジットカード決済のみ利用可能です。"
      >
        <Radio
          label="クレジットカード決済"
          name="payment-disabled"
          value="card"
          default-checked
          aria-disabled="true"
        />
        <Radio label="窓口での現金納付" name="payment-disabled" value="cash" aria-disabled="true" />
        <Radio label="収入証紙による納付" name="payment-disabled" value="stamp" disabled />
      </RadioGroup>
    </section>
  </div>
</template>
