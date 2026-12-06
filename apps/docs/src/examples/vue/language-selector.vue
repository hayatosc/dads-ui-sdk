<script setup lang="ts">
import { LanguageSelector as DadsLanguageSelector } from '@dads-ui/vue/language-selector';

const japanese = {
  locale: 'ja',
  name: '日本語',
  href: '?component=language-selector&lang=ja',
  heading: '窓口のご案内',
};
const languages = [
  japanese,
  {
    locale: 'en',
    name: 'English',
    href: '?component=language-selector&lang=en',
    heading: 'Visitor information',
  },
  {
    locale: 'ko',
    name: '한국어',
    href: '?component=language-selector&lang=ko',
    heading: '창구 안내',
  },
];
const locale = new URLSearchParams(globalThis.location?.search).get('lang');
const language = languages.find((item) => item.locale === locale) ?? japanese;
</script>

<template>
  <DadsLanguageSelector :current-locale="language.locale" :languages="languages" />
  <h2 :lang="language.locale">{{ language.heading }}</h2>
</template>
