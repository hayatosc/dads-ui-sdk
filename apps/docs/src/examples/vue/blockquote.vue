<script setup lang="ts">
import { Blockquote as DadsBlockquote } from '@dads-ui/vue/blockquote';

const source = 'https://laws.e-gov.go.jp/law/321CONSTITUTION';
</script>

<template>
  <figure>
    <DadsBlockquote :cite="source">
      <p>すべて国民は、個人として尊重される。</p>
    </DadsBlockquote>
    <figcaption class="mt-4">
      出典：
      <cite>
        <a class="underline" :href="source">日本国憲法 第十三条</a>
      </cite>
      （抜粋）
    </figcaption>
  </figure>
</template>
