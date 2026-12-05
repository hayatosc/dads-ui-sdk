<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, shallowRef, useTemplateRef } from 'vue';
import { NotificationBanner, NotificationBannerStatus } from '@dads-ui/vue/notification-banner';

const noticeKey = 'dads-example:counter-hours:2026-09';
const dismissed = shallowRef(false);
const status = shallowRef('');
const banner = useTemplateRef('banner');
const restore = useTemplateRef<HTMLButtonElement>('restore');

function readDismissed() {
  dismissed.value = localStorage.getItem(noticeKey) === 'dismissed';
}

function syncDismissal(event: StorageEvent) {
  if (event.storageArea === localStorage && (event.key === noticeKey || event.key === null)) {
    readDismissed();
  }
}

onMounted(() => {
  readDismissed();
  window.addEventListener('storage', syncDismissal);
});

onUnmounted(() => {
  window.removeEventListener('storage', syncDismissal);
});

async function changeVisibility(hide: boolean) {
  if (hide) localStorage.setItem(noticeKey, 'dismissed');
  else localStorage.removeItem(noticeKey);
  dismissed.value = hide;
  await nextTick();
  if (hide) restore.value?.focus();
  else banner.value?.closeButton?.focus();
  status.value = hide
    ? 'お知らせを閉じました。'
    : 'お知らせを再表示しました。受付時間を変更します。';
}
</script>

<template>
  <div class="mt-10 grid gap-6">
    <NotificationBannerStatus :message="status" />
    <button v-if="dismissed" ref="restore" type="button" @click="changeVisibility(false)">
      お知らせを再表示する
    </button>
    <NotificationBanner
      v-else
      ref="banner"
      heading="受付時間を変更します"
      :timestamp="{ dateTime: '2026-09-01', label: '2026年9月1日' }"
      :link="{ href: '#counter-hours', label: '新しい受付時間を確認する' }"
      dismissible
      @dismiss="changeVisibility(true)"
    >
      <p>来庁前に新しい受付時間をご確認ください。</p>
    </NotificationBanner>
    <NotificationBanner type="success" heading="申請を受け付けました">
      <p>控えを保管してください。</p>
    </NotificationBanner>
    <NotificationBanner type="error" heading="申請を送信できませんでした">
      <p>入力内容を確認してください。</p>
    </NotificationBanner>
    <NotificationBanner type="warning" variant="color-chip" heading="申請期限が近づいています">
      <p>期限までに手続きを完了してください。</p>
    </NotificationBanner>
    <NotificationBanner type="info-2" heading="必要書類をご案内します">
      <p>本人確認書類をご用意ください。</p>
    </NotificationBanner>
    <section id="counter-hours" aria-labelledby="counter-hours-heading" tabindex="-1">
      <h2 id="counter-hours-heading" class="text-2xl font-bold">新しい受付時間</h2>
      <p>平日9時から17時まで</p>
    </section>
  </div>
</template>
