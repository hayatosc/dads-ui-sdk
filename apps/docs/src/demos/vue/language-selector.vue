<script setup lang="ts">
import LanguageSelector from '@dads-ui/vue/language-selector';

const standardLanguages = [
  { locale: 'ja', name: '日本語', href: '#ja' },
  { locale: 'en', name: 'English', href: '#en' },
  { locale: 'zh-Hans', name: '中文（简体）', href: '#zh-Hans' },
  { locale: 'ko', name: '한국어', href: '#ko' },
  { locale: 'vi', name: 'Tiếng Việt', href: '#vi' },
];

const extendedLanguages = [
  { locale: 'ja', name: '日本語', href: '#portal-ja' },
  { locale: 'en', name: 'English', href: '#portal-en' },
  { locale: 'zh-Hans', name: '中文（简体）', href: '#portal-zh-Hans' },
  { locale: 'zh-Hant', name: '中文（繁體）', href: '#portal-zh-Hant' },
  { locale: 'ko', name: '한국어', href: '#portal-ko' },
  { locale: 'pt', name: 'Português', href: '#portal-pt' },
  { locale: 'es', name: 'Español', href: '#portal-es' },
];
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">日本語を選択中</h2>
      <div class="flex flex-wrap items-center gap-4">
        <LanguageSelector current-locale="ja" :languages="standardLanguages" />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">英語を選択中</h2>
      <div class="flex flex-wrap items-center gap-4">
        <LanguageSelector current-locale="en" :languages="standardLanguages" />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">多言語ポータル構成（7言語）</h2>
      <div class="flex flex-wrap items-center gap-4">
        <LanguageSelector current-locale="ja" :languages="extendedLanguages" />
      </div>
    </section>
  </div>
</template>
