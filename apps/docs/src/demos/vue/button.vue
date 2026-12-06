<script setup lang="ts">
import { Button as DadsButton, ButtonLink } from '@dads-ui/vue/button';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">バリアント</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="solid-fill">申請を送信</DadsButton>
        <DadsButton variant="outline">下書きを保存</DadsButton>
        <DadsButton variant="text">キャンセル</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">サイズ</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="solid-fill" size="lg">大サイズ</DadsButton>
        <DadsButton variant="solid-fill" size="md">中サイズ</DadsButton>
        <DadsButton variant="solid-fill" size="sm">小サイズ</DadsButton>
        <DadsButton variant="solid-fill" size="xs">極小サイズ</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">無効状態</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="solid-fill" aria-disabled="true">送信不可</DadsButton>
        <DadsButton variant="outline" aria-disabled="true">保存不可</DadsButton>
        <DadsButton variant="text" aria-disabled="true">操作不可</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">アイコン付き・リンク</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="solid-fill">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          申請書をダウンロード
        </DadsButton>
        <ButtonLink variant="solid-fill" href="#online-apply">オンライン申請へ進む</ButtonLink>
        <ButtonLink variant="outline" href="#guide">手続き案内を見る</ButtonLink>
      </div>
    </section>
  </div>
</template>
