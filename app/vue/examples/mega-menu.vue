<script setup lang="ts">
import HeaderContainer from '@dads-ui/vue/header-container';
import MegaMenu, {
  MegaMenuDirectLink,
  MegaMenuLink,
  MegaMenuSection,
} from '@dads-ui/vue/mega-menu';

const navigationLabel = '手続メニュー';
const sections = [
  {
    id: 'visiting',
    label: '窓口案内',
    description: '来庁前に場所と受付時間をご確認ください。',
    pages: [
      { id: 'reception', title: '受付時間', text: '受付は平日の午前9時から午後5時までです。' },
      { id: 'access', title: '交通アクセス', text: '最寄り駅から東口を出て徒歩5分です。' },
      { id: 'floor', title: '庁舎案内図', text: '総合案内は本庁舎の1階にあります。' },
    ],
  },
  {
    id: 'certificates',
    label: '証明書の申請',
    description: '必要な証明書と申請方法をお選びください。',
    pages: [
      { id: 'residence', title: '住民票', text: '本人確認書類を持って市民窓口にお越しください。' },
      { id: 'tax', title: '納税証明書', text: '税務窓口で申請を受け付けています。' },
    ],
  },
];
</script>

<template>
  <HeaderContainer layout="slim">
    <template #brand>
      <a
        class="text-xl font-bold text-dads-gray-900 no-underline hover:underline"
        href="#service-centre"
      >
        市民サービスセンター
      </a>
    </template>
    <template #persistent-items>
      <a class="inline-flex min-h-11 items-center" href="#account">マイページ</a>
    </template>
    <template #navigation>
      <MegaMenu :aria-label="navigationLabel">
        <MegaMenuSection
          v-for="section in sections"
          :key="section.id"
          :label="section.label"
          :overview-href="`#${section.id}`"
          :overview-label="`${section.label}の概要`"
        >
          <template #description><p>{{ section.description }}</p></template>
          <MegaMenuLink
            v-for="destination in section.pages"
            :key="destination.id"
            :href="`#${destination.id}`"
          >
            {{ destination.title }}
          </MegaMenuLink>
        </MegaMenuSection>
        <MegaMenuDirectLink href="#assistance">相談窓口</MegaMenuDirectLink>
      </MegaMenu>
    </template>
    <template #mobile-navigation>
      <nav :aria-label="navigationLabel">
        <ul class="space-y-3 dads-in-a:inline-flex dads-in-a:min-h-11 dads-in-a:items-center">
          <li v-for="section in sections" :key="section.id">
            <a :href="`#${section.id}`">{{ section.label }}の概要</a>
            <ul class="ps-5">
              <li v-for="destination in section.pages" :key="destination.id">
                <a :href="`#${destination.id}`">{{ destination.title }}</a>
              </li>
            </ul>
          </li>
          <li><a href="#assistance">相談窓口</a></li>
        </ul>
      </nav>
    </template>
  </HeaderContainer>
  <section class="space-y-5 py-6" aria-labelledby="service-centre">
    <h2 id="service-centre" class="text-xl font-bold" tabindex="-1">市民サービスセンター</h2>
    <section v-for="section in sections" :key="section.id" :aria-labelledby="section.id">
      <h3 :id="section.id" class="font-bold" tabindex="-1">{{ section.label }}</h3>
      <p>{{ section.description }}</p>
      <div v-for="destination in section.pages" :key="destination.id" class="py-2">
        <h4 :id="destination.id" tabindex="-1">{{ destination.title }}</h4>
        <p>{{ destination.text }}</p>
      </div>
    </section>
    <h3 id="assistance" tabindex="-1">相談窓口</h3>
    <p>総合案内で担当の窓口をご案内します。</p>
    <h3 id="account" tabindex="-1">マイページ</h3>
    <p>ログイン済みの方は手続の申請状況を確認できます。</p>
  </section>
</template>
