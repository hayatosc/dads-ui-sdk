<script setup lang="ts">
import { UtilityLink as DadsUtilityLink } from '@dads-ui/vue/utility-link';
</script>

<template>
  <section class="mt-10 grid gap-4" aria-labelledby="contact">
    <nav aria-label="関連情報" class="flex flex-wrap items-baseline gap-x-3">
      <DadsUtilityLink href="#contact">
        <template #lead-icon>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
            <rect x="1.5" y="3.5" width="13" height="9" rx="1" />
            <path d="m2 4 6 5 6-5" />
          </svg>
        </template>
        問い合わせ窓口
      </DadsUtilityLink>
      <span aria-hidden="true">|</span>
      <DadsUtilityLink href="https://www.digital.go.jp/" target="_blank" rel="noopener">
        デジタル庁のウェブサイト
      </DadsUtilityLink>
    </nav>
    <h2 id="contact" tabindex="-1">問い合わせ窓口</h2>
    <p>手続きのご相談は市役所の総合窓口で受け付けています。</p>
  </section>
</template>
