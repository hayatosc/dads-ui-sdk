<script setup lang="ts">
import { useTemplateRef } from 'vue';
import ScrollTopButton from '@dads-ui/vue/scroll-top-button';

const heading = useTemplateRef<HTMLHeadingElement>('heading');
const topics = {
  あ: '印鑑登録',
  か: '介護保険',
  さ: '住民票',
  た: '転居届',
  な: '納税証明書',
  は: '保育施設',
  ま: 'マイナンバーカード',
  や: '予防接種',
  ら: '療育相談',
  わ: '忘れ物',
};
</script>

<template>
  <h2 ref="heading" tabindex="-1">資料の読み方</h2>
  <p>既存画面の保守用です。新しい画面ではこの非推奨のボタンを追加しないでください。</p>
  <details>
    <summary>索引を表示する</summary>
    <ul>
      <li v-for="(_, kana) in topics" :key="kana">
        <a :href="`#index-${kana}`">{{ kana }}行</a>
      </li>
    </ul>
  </details>
  <section v-for="(topic, kana) in topics" :key="kana" class="py-6">
    <h3 :id="`index-${kana}`">{{ kana }}行</h3>
    <p>{{ topic }}</p>
  </section>
  <ScrollTopButton :top-target="heading" />
</template>
