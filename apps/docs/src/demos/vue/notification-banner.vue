<script setup lang="ts">
import { ref } from 'vue';
import { Button } from '@dads-ui/vue/button';
import { NotificationBanner } from '@dads-ui/vue/notification-banner';

const dismissed = ref(false);
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-4">
      <h2 class="text-base font-bold text-solid-gray-800">スタンダード</h2>
      <div class="grid gap-4">
        <div v-if="dismissed" class="flex flex-wrap items-center gap-3">
          <p class="text-sm text-solid-gray-700">バナーを閉じました。</p>
          <Button variant="outline" size="sm" @click="dismissed = false">バナーを再表示</Button>
        </div>
        <NotificationBanner
          v-else
          type="info-1"
          variant="standard"
          heading="システムメンテナンスのお知らせ"
          heading-as="h3"
          :timestamp="{ dateTime: '2026-09-01', label: '2026年9月1日' }"
          dismissible
          @dismiss="dismissed = true"
        >
          <p>9 月 10 日（木）2:00〜5:00 はオンライン申請サービスを一時停止します。</p>
        </NotificationBanner>

        <NotificationBanner
          type="info-2"
          variant="standard"
          heading="窓口の受付時間変更について"
          heading-as="h3"
        >
          <p>来月より毎週水曜日は 19:00 まで窓口受付を延長します。</p>
        </NotificationBanner>

        <NotificationBanner
          type="success"
          variant="standard"
          heading="申請を受け付けました"
          heading-as="h3"
        >
          <p>到達番号を控えて保管してください。審査結果はメールでお知らせします。</p>
        </NotificationBanner>

        <NotificationBanner
          type="warning"
          variant="standard"
          heading="提出期限が近づいています"
          heading-as="h3"
        >
          <p>今月末までに必要書類の添付と最終送信を完了してください。</p>
        </NotificationBanner>

        <NotificationBanner
          type="error"
          variant="standard"
          heading="入力内容に誤りがあります"
          heading-as="h3"
        >
          <p>必須項目の未入力または形式の誤りを確認し、再度送信してください。</p>
          <template #actions>
            <Button variant="solid-fill" size="sm">入力内容を修正する</Button>
            <Button variant="outline" size="sm">下書きを保存</Button>
          </template>
        </NotificationBanner>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-solid-gray-800">カラーチップ</h2>
      <div class="grid gap-4">
        <NotificationBanner
          type="info-1"
          variant="color-chip"
          heading="電子証明書の有効期限確認のお願い"
          heading-as="h3"
          :link="{ href: '#certificate-renewal', label: '更新手続きの詳細を確認する' }"
        >
          <p>有効期限を過ぎるとコンビニ交付やオンライン申請が利用できなくなります。</p>
        </NotificationBanner>

        <NotificationBanner
          type="warning"
          variant="color-chip"
          heading="一時保存中の申請データがあります"
          heading-as="h3"
        >
          <p>入力途中の転入予約申請が保存されています。保存期限は作成から 14 日間です。</p>
        </NotificationBanner>
      </div>
    </section>
  </div>
</template>
