<script setup lang="ts">
import HeaderContainer from '@dads-ui/vue/header-container';
import HorizontalMenu from '@dads-ui/vue/horizontal-menu';
import LanguageSelector from '@dads-ui/vue/language-selector';
import MobileMenu from '@dads-ui/vue/mobile-menu';
import UtilityLink from '@dads-ui/vue/utility-link';

const languages = [
  { locale: 'ja', name: '日本語', href: '#lang-ja' },
  { locale: 'en', name: 'English', href: '#lang-en' },
  { locale: 'zh-Hans', name: '中文（简体）', href: '#lang-zh' },
  { locale: 'ko', name: '한국어', href: '#lang-ko' },
];

const horizontalItems = [
  { href: '#home', label: 'ホーム' },
  {
    id: 'procedures',
    label: 'くらし・手続き',
    links: [
      { href: '#residence', label: '住民票・戸籍' },
      { href: '#moving', label: '引っ越し・転入届' },
      { href: '#mynumber', label: 'マイナンバーカード' },
    ],
  },
  { href: '#childcare', label: '子育て・教育' },
  { href: '#disaster', label: '防災・安全' },
];

const slimItems = [
  { href: '#apply', label: '申請一覧' },
  { href: '#status', label: '審査状況' },
  { href: '#guide', label: 'ご利用案内' },
];

const mobileItems = [
  { id: 'home', href: '#home', label: 'ホーム' },
  {
    id: 'procedures',
    label: 'くらし・手続き',
    links: [
      { id: 'residence', href: '#residence', label: '住民票・戸籍', current: true },
      { id: 'moving', href: '#moving', label: '引っ越し・転入届' },
      { id: 'mynumber', href: '#mynumber', label: 'マイナンバーカード' },
    ],
  },
  { id: 'childcare', href: '#childcare', label: '子育て・教育' },
  { id: 'disaster', href: '#disaster', label: '防災・安全' },
];
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">フルレイアウト</h2>
      <HeaderContainer layout="full">
        <template #brand>
          <a href="#home">デジタル行政ポータル</a>
        </template>
        <template #persistent-items>
          <UtilityLink href="#hours">受付時間</UtilityLink>
        </template>
        <template #utilities>
          <LanguageSelector current-locale="ja" :languages="languages" />
        </template>
        <template #navigation>
          <HorizontalMenu label="主要メニュー" :items="horizontalItems" current-href="#residence" />
        </template>
        <template #mobile-navigation>
          <MobileMenu label="主要メニュー" :items="mobileItems" />
        </template>
      </HeaderContainer>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">スリムレイアウト</h2>
      <HeaderContainer layout="slim">
        <template #brand>
          <a href="#home">オンライン申請システム</a>
        </template>
        <template #persistent-items>
          <UtilityLink href="#faq">よくある質問</UtilityLink>
        </template>
        <template #utilities>
          <LanguageSelector current-locale="ja" :languages="languages" />
        </template>
        <template #navigation>
          <HorizontalMenu label="申請メニュー" :items="slimItems" current-href="#apply" />
        </template>
        <template #mobile-navigation>
          <MobileMenu label="申請メニュー" :items="mobileItems" mode="inline" />
        </template>
      </HeaderContainer>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">
        シンプル構成（ブランド・ユーティリティ）
      </h2>
      <HeaderContainer layout="slim">
        <template #brand>
          <a href="#home">市民窓口ガイド</a>
        </template>
        <template #utilities>
          <UtilityLink href="#contact">お問い合わせ</UtilityLink>
        </template>
      </HeaderContainer>
    </section>
  </div>
</template>
