<script setup lang="ts">
import { InputText } from '@dads-ui/vue/input-text';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">サイズ</h2>
      <div class="max-w-md space-y-4">
        <InputText label="氏名" block-size="lg" name="name-lg" autocomplete="name" />
        <InputText label="フリガナ" block-size="md" name="kana-md" />
        <InputText label="郵便番号" block-size="sm" name="postal-sm" />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">ラベル・補足テキスト付き</h2>
      <div class="max-w-md">
        <InputText
          label="メールアドレス"
          type="email"
          name="email"
          required
          autocomplete="email"
          support-text="申請完了の通知を受け取るメールアドレスを入力してください。例：taro@example.go.jp"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">エラー状態</h2>
      <div class="max-w-md">
        <InputText
          label="郵便番号"
          name="postal-error"
          required
          support-text="ハイフンなしの半角数字7桁で入力してください。"
          default-value="100-001"
          error-text="半角数字7桁で入力してください。"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">読み取り専用・無効</h2>
      <div class="max-w-md space-y-4">
        <InputText
          label="受付番号"
          name="receipt-id"
          readonly
          default-value="APP-2026-004821"
          support-text="自動採番された番号のため編集できません。"
        />
        <InputText
          label="所属自治体"
          name="municipality-disabled"
          disabled
          default-value="東京都千代田区"
        />
        <InputText
          label="申請区分"
          name="category-aria-disabled"
          aria-disabled="true"
          default-value="オンライン申請"
          support-text="キーボードフォーカスは維持されます。"
        />
      </div>
    </section>
  </div>
</template>
