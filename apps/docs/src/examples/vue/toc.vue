<script setup lang="ts">
import { Toc as DadsToc } from '@dads-ui/vue/toc';

const documents = { targetId: '必要書類', label: '必要書類' };
const application = { targetId: 'application', label: '申し込み方法', items: [documents] };
const contact = { targetId: 'contact', label: '問い合わせ先' };
const sections = [application, contact];
</script>

<template>
  <div class="grid gap-6">
    <DadsToc :items="sections" border="solid" />
    <section>
      <h2 :id="application.targetId" tabindex="-1">{{ application.label }}</h2>
      <p>必要な書類を窓口へお持ちください。</p>
      <h3 :id="documents.targetId" tabindex="-1">{{ documents.label }}</h3>
      <p>申込書と本人確認書類をご用意ください。</p>
    </section>
    <section>
      <h2 :id="contact.targetId" tabindex="-1">{{ contact.label }}</h2>
      <p>市民センター受付でご案内します。</p>
    </section>
  </div>
</template>
