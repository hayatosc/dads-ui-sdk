<script setup lang="ts">
import { shallowRef } from 'vue';
import Textarea from '@dads-ui/vue/textarea';

const feedback = shallowRef('申請手続きの画面構成がわかりやすく、スムーズに入力を完了できました。');
const overflowText = shallowRef(
  '転入届の提出にあたり、世帯主の変更および国民健康保険の加入手続きも同日に窓口でまとめて行いたいと考えています。',
);
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">基本</h2>
      <div class="max-w-lg">
        <Textarea label="お問い合わせ内容" name="inquiry" :rows="4" />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">ラベル・必須・サポートテキスト</h2>
      <div class="max-w-lg">
        <Textarea
          label="申請理由"
          name="reason"
          required
          support-text="具体的な事情や背景を簡潔にご記入ください。"
          :rows="4"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">文字数カウンター付き</h2>
      <div class="max-w-lg">
        <Textarea
          v-model="feedback"
          label="ご意見・ご要望"
          name="feedback"
          support-text="100文字以内で入力してください。超過するとエラーが表示されます。"
          :character-limit="100"
          :rows="4"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">エラー状態</h2>
      <div class="max-w-lg space-y-4">
        <Textarea
          label="補足説明"
          name="note-error"
          required
          error-text="補足説明を入力してください。"
          :rows="3"
        />
        <Textarea
          v-model="overflowText"
          label="備考（文字数超過の例）"
          name="note-overflow"
          support-text="40文字以内で入力してください。"
          :character-limit="40"
          :rows="3"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">読み取り専用</h2>
      <div class="max-w-lg">
        <Textarea
          label="申請内容の確認"
          name="summary-readonly"
          readonly
          default-value="2026年4月1日付の転入届に関する事前申請です。窓口での本人確認書類の提示を予定しています。"
          :rows="3"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効状態</h2>
      <div class="max-w-lg space-y-4">
        <Textarea
          label="担当者コメント"
          name="staff-comment"
          disabled
          default-value="審査完了後に自動記録されます。"
          :rows="3"
        />
        <Textarea
          label="システム備考"
          name="system-note"
          aria-disabled="true"
          default-value="この項目は編集できません。"
          :rows="3"
        />
      </div>
    </section>
  </div>
</template>
