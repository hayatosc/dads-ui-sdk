<script setup lang="ts">
import { Accordion as DadsAccordion } from '@dads-ui/vue/accordion';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">基本</h2>
      <DadsAccordion heading-as="h3">
        <template #summary>マイナンバーカードの受け取りには予約が必要ですか？</template>
        <p>
          混雑緩和のため、事前の来庁予約をお願いしています。交付通知書に記載された予約サイトまたは専用ダイヤルからお申し込みください。
        </p>
      </DadsAccordion>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">複数項目の積み上げ</h2>
      <div>
        <DadsAccordion heading-as="h3">
          <template #summary>転入届はいつまでに提出すればよいですか？</template>
          <p>新しい住所に住み始めた日から14日以内に、市区町村の窓口で手続きを行ってください。</p>
        </DadsAccordion>
        <DadsAccordion heading-as="h3">
          <template #summary>住民票の写しはコンビニエンスストアで取得できますか？</template>
          <p>
            利用者証明用電子証明書が搭載されたマイナンバーカードをお持ちであれば、全国の対応店舗で取得できます。
          </p>
        </DadsAccordion>
        <DadsAccordion heading-as="h3">
          <template #summary>代理人による印鑑登録は可能ですか？</template>
          <p>
            委任状および本人確認書類をご用意いただくことで手続きできます。ただし、照会書による本人確認のため即日交付はできません。
          </p>
        </DadsAccordion>
      </div>
    </section>
  </div>
</template>
