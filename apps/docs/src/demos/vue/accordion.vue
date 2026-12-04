<script setup lang="ts">
import { shallowRef } from 'vue';
import DadsAccordion from '@dads-ui/vue/accordion';

const expandedOpen = shallowRef(true);
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">単体（基本）</h2>
      <DadsAccordion heading-as="h3">
        <template #summary>マイナンバーカードの受け取りには予約が必要ですか？</template>
        <p>
          混雑緩和のため、事前の来庁予約をお願いしています。交付通知書に記載された予約サイトまたは専用ダイヤルからお申し込みください。
        </p>
      </DadsAccordion>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">複数の項目</h2>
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

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">初期展開状態</h2>
      <DadsAccordion v-model:open="expandedOpen" heading-as="h3">
        <template #summary>窓口の受付時間と持ち物について</template>
        <p>平日の午前8時30分から午後5時15分まで受け付けています（祝日・年末年始を除く）。</p>
        <ul>
          <li>マイナンバーカードまたは運転免許証などの本人確認書類</li>
          <li>手続きに必要な通知書や申請書</li>
          <li>手数料（現金またはキャッシュレス決済に対応）</li>
        </ul>
      </DadsAccordion>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">先頭へ戻るリンク付き</h2>
      <DadsAccordion
        heading-as="h3"
        back-link-label="「オンライン申請の対象手続きと注意事項」の先頭へ戻る"
      >
        <template #summary>オンライン申請の対象手続きと注意事項</template>
        <p>
          マイナポータルを利用することで、転出届や児童手当の現況届、住民票の写しの請求などを24時間いつでもオンラインで申請できます。
        </p>
        <p>
          申請にあたっては、有効な署名用電子証明書が格納されたマイナンバーカードと、カード読み取りに対応したスマートフォンまたはICカードリーダーが必要です。
        </p>
        <ul>
          <li>申請内容に不備がある場合は、登録したメールアドレスへ補正依頼をお送りします。</li>
          <li>システムメンテナンス中は一時的に手続きをご利用いただけない場合があります。</li>
          <li>
            手数料が必要な手続きは、申請完了後にクレジットカードまたは電子マネーで納付します。
          </li>
        </ul>
      </DadsAccordion>
    </section>
  </div>
</template>
