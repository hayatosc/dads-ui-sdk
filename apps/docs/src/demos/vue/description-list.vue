<script setup lang="ts">
import { DescriptionList, DescriptionListItem } from '@dads-ui/vue/description-list';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">マーカーなし</h2>
      <DescriptionList>
        <DescriptionListItem>
          <template #term>受付窓口</template>
          市民センター 1 階 総合窓口
        </DescriptionListItem>
        <DescriptionListItem>
          <template #term>受付時間</template>
          平日 8:30〜17:15（祝日・年末年始を除く）
        </DescriptionListItem>
        <DescriptionListItem>
          <template #term>手数料</template>
          1 通につき 300 円（オンライン申請は 200 円）
        </DescriptionListItem>
      </DescriptionList>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">箇条書きマーカー</h2>
      <DescriptionList marker="bullet">
        <DescriptionListItem>
          <template #term>対象者</template>
          市内に住民票があり、マイナンバーカードを保有している方
        </DescriptionListItem>
        <DescriptionListItem>
          <template #term>必要書類</template>
          マイナンバーカードおよび署名用電子証明書の暗証番号（英数字 6〜16 文字）
        </DescriptionListItem>
        <DescriptionListItem>
          <template #term>交付までの目安</template>
          申請受付から 3 営業日以内に登録住所へ郵送します。
        </DescriptionListItem>
      </DescriptionList>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">カスタムマーカー</h2>
      <DescriptionList marker="custom">
        <DescriptionListItem>
          <template #marker>※1</template>
          <template #term>本人確認書類の範囲</template>
          運転免許証、パスポート、マイナンバーカードなど顔写真付きの官公署発行書類 1
          点をご提示ください。
        </DescriptionListItem>
        <DescriptionListItem>
          <template #marker>※2</template>
          <template #term>代理人による申請</template>
          同一世帯以外の方が申請する場合は、委任状と代理人の本人確認書類が必要です。
        </DescriptionListItem>
        <DescriptionListItem>
          <template #marker>※3</template>
          <template #term>郵送申請の返信用封筒</template>
          返送先住所を記入し、必要な額の切手を貼付した封筒を同封してください。
        </DescriptionListItem>
      </DescriptionList>
    </section>
  </div>
</template>
