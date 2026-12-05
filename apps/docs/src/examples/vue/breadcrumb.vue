<script setup lang="ts">
import { Breadcrumb as DadsBreadcrumb } from '@dads-ui/vue/breadcrumb';

defineProps<{ trailOnly?: boolean }>();

const home = { href: '?component=breadcrumb&section=home', label: '案内トップ' };
const forms = { href: '?component=breadcrumb&section=forms', label: '手続き一覧' };
const address = { href: '?component=breadcrumb', label: '転居の届出' };

const section = new URLSearchParams(globalThis.location?.search).get('section');
const current = section === 'home' ? home : section === 'forms' ? forms : address;
const ancestors = current === home ? [] : current === forms ? [home] : [home, forms];
</script>

<template>
  <DadsBreadcrumb v-if="trailOnly" :ancestors="ancestors" :current="current.label" />
  <section v-else aria-labelledby="breadcrumb-example-title" class="mt-10 grid gap-4">
    <h2 id="breadcrumb-example-title">{{ current.label }}</h2>
    <p v-if="current === address">新しい住所を登録する際に必要な書類を確認できます。</p>
    <a v-else-if="current === forms" :href="address.href" class="underline">{{ address.label }}</a>
    <a v-else :href="forms.href" class="underline">{{ forms.label }}</a>
  </section>
</template>
