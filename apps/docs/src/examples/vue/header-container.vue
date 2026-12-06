<script setup lang="ts">
import { shallowRef } from 'vue';
import { cn } from 'cn';
import { HeaderContainer } from '@dads-ui/vue/header-container';
import { MobileMenu } from '@dads-ui/vue/mobile-menu';

const destinationClass = cn(
  'inline-flex min-h-11 items-center px-3 md:min-h-16 md:px-5',
  'font-bold text-solid-gray-900 no-underline',
  'hover:bg-solid-gray-50 hover:underline',
);

const variant = shallowRef('standard');
const destinations = [
  { id: 'moving', href: '#city-moving', label: '引っ越し' },
  { id: 'family', href: '#city-family', label: '子育て' },
];
</script>

<template>
  <label class="mb-3 block">
    ヘッダーの構成
    <select v-model="variant">
      <option value="standard">標準</option>
      <option value="mobile">モバイルナビゲーション</option>
      <option value="utilities">お問い合わせのみ</option>
      <option value="brand">ブランドのみ</option>
    </select>
  </label>
  <HeaderContainer>
    <template #brand>
      <a
        class="text-xl font-bold text-solid-gray-900 no-underline hover:underline"
        href="#city-services"
      >
        くらしの手続案内
      </a>
    </template>
    <template v-if="variant === 'standard' || variant === 'mobile'" #persistent-items>
      <a class="inline-flex min-h-11 items-center" href="#city-hours">受付時間</a>
    </template>
    <template v-if="variant !== 'brand'" #utilities>
      <a href="#city-help">お問い合わせ</a>
    </template>
    <template v-if="variant === 'standard' || variant === 'mobile'" #navigation>
      <nav aria-label="主な手続">
        <ul class="flex flex-col md:flex-row">
          <li v-for="destination in destinations" :key="destination.id">
            <a :class="destinationClass" :href="destination.href">
              {{ destination.label }}
            </a>
          </li>
        </ul>
      </nav>
    </template>
    <template v-if="variant === 'mobile'" #mobile-navigation>
      <MobileMenu label="主な手続" :items="destinations" />
    </template>
  </HeaderContainer>
  <section class="space-y-3 py-6" aria-labelledby="city-services">
    <h2 id="city-services" class="text-xl font-bold" tabindex="-1">くらしの手続案内</h2>
    <h3 id="city-moving" tabindex="-1">引っ越し</h3>
    <p>転入の際は、窓口で住所変更の手続をしてください。</p>
    <h3 id="city-family" tabindex="-1">子育て</h3>
    <p>保育所の利用に必要な書類をご案内します。</p>
    <h3 id="city-hours" tabindex="-1">受付時間</h3>
    <p>平日の午前8時30分から午後5時までです。</p>
    <h3 id="city-help" tabindex="-1">お問い合わせ</h3>
    <p>各種申請は市民窓口でご相談ください。</p>
  </section>
</template>
