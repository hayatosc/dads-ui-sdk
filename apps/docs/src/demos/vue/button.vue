<script setup lang="ts">
import DadsButton, { ButtonLink } from '@dads-ui/vue/button';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">バリアント</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="solid-fill">申請を送信</DadsButton>
        <DadsButton variant="outline">下書きを保存</DadsButton>
        <DadsButton variant="text">キャンセル</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">塗りボタンのサイズ</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="solid-fill" size="lg">Large</DadsButton>
        <DadsButton variant="solid-fill" size="md">Medium</DadsButton>
        <DadsButton variant="solid-fill" size="sm">Small</DadsButton>
        <DadsButton variant="solid-fill" size="xs">X-Small</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">アウトラインボタンのサイズ</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="outline" size="lg">Large</DadsButton>
        <DadsButton variant="outline" size="md">Medium</DadsButton>
        <DadsButton variant="outline" size="sm">Small</DadsButton>
        <DadsButton variant="outline" size="xs">X-Small</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">テキストボタンのサイズ</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="text" size="lg">Large</DadsButton>
        <DadsButton variant="text" size="md">Medium</DadsButton>
        <DadsButton variant="text" size="sm">Small</DadsButton>
        <DadsButton variant="text" size="xs">X-Small</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効状態</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton variant="solid-fill" aria-disabled="true">送信不可</DadsButton>
        <DadsButton variant="outline" aria-disabled="true">保存不可</DadsButton>
        <DadsButton variant="text" aria-disabled="true">操作不可</DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">リンクボタン</h2>
      <div class="flex flex-wrap items-center gap-4">
        <ButtonLink variant="solid-fill" href="#online-apply">オンライン申請へ進む</ButtonLink>
        <ButtonLink variant="outline" href="#guide">手続き案内を見る</ButtonLink>
        <ButtonLink variant="text" href="#faq">よくある質問</ButtonLink>
        <ButtonLink variant="solid-fill" href="#closed" aria-disabled="true">受付終了</ButtonLink>
        <ButtonLink variant="outline" href="#preparing" aria-disabled="true">公開準備中</ButtonLink>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">アイコン付き</h2>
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
        <DadsButton variant="outline">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          添付書類を追加
        </DadsButton>
        <DadsButton variant="text">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M14 5h5v5m0-5-9 9M19 14v5H5V5h5"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          関連資料を開く
        </DadsButton>
      </div>
    </section>
  </div>
</template>
