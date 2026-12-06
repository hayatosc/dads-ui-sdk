<script setup lang="ts">
import {
  MegaMenu,
  MegaMenuDirectLink,
  MegaMenuLink,
  MegaMenuSection,
} from '@dads-ui/vue/mega-menu';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">
        カテゴリナビゲーション（展開パネル・直接リンク・現在地表示）
      </h2>
      <MegaMenu aria-label="行政サービスメニュー">
        <MegaMenuSection
          label="くらし・手続き"
          overview-href="#life-overview"
          overview-label="くらし・手続きトップへ"
        >
          <template #description>
            <p>住民票や戸籍の請求、引っ越しに伴う各種届出をオンラインで確認できます。</p>
          </template>
          <MegaMenuLink href="#residence" current>住民票の写しの請求</MegaMenuLink>
          <MegaMenuLink href="#moving">引っ越し・転入届</MegaMenuLink>
          <MegaMenuLink href="#mynumber">マイナンバーカード</MegaMenuLink>
          <MegaMenuLink href="#seal">印鑑登録証明書</MegaMenuLink>
          <MegaMenuLink href="#tax">住民税・納税証明</MegaMenuLink>
          <MegaMenuLink href="#insurance">国民健康保険</MegaMenuLink>
        </MegaMenuSection>

        <MegaMenuSection
          label="子育て・教育"
          overview-href="#childcare-overview"
          overview-label="子育て・教育トップへ"
        >
          <template #description>
            <p>妊娠・出産から保育所・学校の入学手続きまで、子育て支援制度をご案内します。</p>
          </template>
          <MegaMenuLink href="#allowance">児童手当の申請</MegaMenuLink>
          <MegaMenuLink href="#nursery">保育所・認定こども園</MegaMenuLink>
          <MegaMenuLink href="#medical-aid">子ども医療費助成</MegaMenuLink>
          <MegaMenuLink href="#school">小・中学校の入学・転校</MegaMenuLink>
        </MegaMenuSection>

        <MegaMenuSection
          label="防災・安全"
          overview-href="#disaster-overview"
          overview-label="防災・安全トップへ"
        >
          <template #description>
            <p>ハザードマップ、指定避難所の一覧、防災メールの登録方法を確認できます。</p>
          </template>
          <MegaMenuLink href="#shelters">指定避難所一覧</MegaMenuLink>
          <MegaMenuLink href="#hazard-map">ハザードマップ</MegaMenuLink>
          <MegaMenuLink href="#alerts">防災情報メール登録</MegaMenuLink>
          <MegaMenuLink href="#supplies">非常用持ち出し品の備え</MegaMenuLink>
        </MegaMenuSection>

        <MegaMenuDirectLink href="#news">お知らせ</MegaMenuDirectLink>
      </MegaMenu>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">直接リンクが現在ページの場合</h2>
      <MegaMenu aria-label="サポートメニュー">
        <MegaMenuSection
          label="申請・届出ガイド"
          overview-href="#guide-overview"
          overview-label="申請ガイド一覧へ"
        >
          <template #description>
            <p>オンライン申請に必要な事前準備と対応環境をご案内します。</p>
          </template>
          <MegaMenuLink href="#guide-prepare">必要なものの準備</MegaMenuLink>
          <MegaMenuLink href="#guide-sign">電子署名の方法</MegaMenuLink>
          <MegaMenuLink href="#guide-payment">手数料のオンライン決済</MegaMenuLink>
        </MegaMenuSection>

        <MegaMenuSection
          label="相談・窓口予約"
          overview-href="#consultation-overview"
          overview-label="窓口案内へ"
        >
          <template #description>
            <p>市役所窓口の混雑状況確認や事前予約ができます。</p>
          </template>
          <MegaMenuLink href="#reservation">窓口来庁予約</MegaMenuLink>
          <MegaMenuLink href="#hours">開庁時間・アクセス</MegaMenuLink>
        </MegaMenuSection>

        <MegaMenuDirectLink href="#faq" current>よくある質問</MegaMenuDirectLink>
      </MegaMenu>
    </section>
  </div>
</template>
