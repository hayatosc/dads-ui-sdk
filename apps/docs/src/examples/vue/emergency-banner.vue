<script setup lang="ts">
import { EmergencyBanner } from '@dads-ui/vue/emergency-banner';
</script>

<template>
  <div class="mt-10 grid gap-6">
    <EmergencyBanner
      heading="訓練による窓口閉鎖のお知らせ"
      :timestamp="{ dateTime: '2026-09-01T09:00:00+09:00', label: '2026年9月1日 9時00分' }"
      :action="{ href: '#temporary-counter', label: '臨時窓口を確認する' }"
    >
      <p>防災訓練のため、本庁舎の窓口を一時閉鎖しています。</p>
    </EmergencyBanner>
    <section id="temporary-counter" aria-labelledby="temporary-counter-heading" tabindex="-1">
      <h2 id="temporary-counter-heading" class="text-2xl font-bold">臨時窓口のご案内</h2>
      <p>訓練中は別館の受付をご利用ください。</p>
    </section>
  </div>
</template>
