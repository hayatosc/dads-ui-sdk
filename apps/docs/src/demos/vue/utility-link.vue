<script setup lang="ts">
import DadsUtilityLink from '@dads-ui/vue/utility-link';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">基本</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsUtilityLink href="#contact">お問い合わせ</DadsUtilityLink>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">先頭アイコン付き</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsUtilityLink href="#faq">
          <template #lead-icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-1-5h2v2h-2v-2zm1-9a3.5 3.5 0 0 0-3.5 3.5h2A1.5 1.5 0 1 1 12 11c-.83 0-1.5.67-1.5 1.5V14h2v-1.2A3.5 3.5 0 0 0 12 6z"
              />
            </svg>
          </template>
          よくある質問
        </DadsUtilityLink>
        <DadsUtilityLink href="#inquiry">
          <template #lead-icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 5h18v14H3V5zm2 2v.5l7 4.7 7-4.7V7H5zm14 10V9.9l-7 4.7-7-4.7V17h14z" />
            </svg>
          </template>
          ご意見・ご要望
        </DadsUtilityLink>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">外部リンク（新規タブで開く）</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsUtilityLink href="https://design.digital.go.jp/dads/" target="_blank" rel="noreferrer">
          デジタル庁デザインシステム
        </DadsUtilityLink>
        <DadsUtilityLink href="https://www.digital.go.jp/" target="_blank" rel="noreferrer">
          <template #lead-icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.9 9h-3a15.3 15.3 0 0 0-1.4-5 8 8 0 0 1 4.4 5zM12 4.1A13.3 13.3 0 0 1 14.9 11H9.1A13.3 13.3 0 0 1 12 4.1zM4.1 13h3a15.3 15.3 0 0 0 1.4 5 8 8 0 0 1-4.4-5zm3-2h-3a8 8 0 0 1 4.4-5 15.3 15.3 0 0 0-1.4 5zm4.9 8.9A13.3 13.3 0 0 1 9.1 13h5.8A13.3 13.3 0 0 1 12 19.9zm3.5-1.9a15.3 15.3 0 0 0 1.4-5h3a8 8 0 0 1-4.4 5z"
              />
            </svg>
          </template>
          デジタル庁ウェブサイト
        </DadsUtilityLink>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">複数リンクの配置</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsUtilityLink href="#sitemap">サイトマップ</DadsUtilityLink>
        <DadsUtilityLink href="#accessibility">アクセシビリティ方針</DadsUtilityLink>
        <DadsUtilityLink href="#faq-list">
          <template #lead-icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-1-5h2v2h-2v-2zm1-9a3.5 3.5 0 0 0-3.5 3.5h2A1.5 1.5 0 1 1 12 11c-.83 0-1.5.67-1.5 1.5V14h2v-1.2A3.5 3.5 0 0 0 12 6z"
              />
            </svg>
          </template>
          よくある質問
        </DadsUtilityLink>
        <DadsUtilityLink href="#contact-desk">
          <template #lead-icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 5h18v14H3V5zm2 2v.5l7 4.7 7-4.7V7H5zm14 10V9.9l-7 4.7-7-4.7V17h14z" />
            </svg>
          </template>
          お問い合わせ
        </DadsUtilityLink>
        <DadsUtilityLink href="https://design.digital.go.jp/dads/" target="_blank" rel="noreferrer">
          外部ポータル
        </DadsUtilityLink>
      </div>
    </section>
  </div>
</template>
