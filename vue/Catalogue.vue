<script setup lang="ts">
import { defineAsyncComponent, shallowRef, type Component } from 'vue';
import DadsButton, { ButtonLink as DadsButtonLink } from '@dads-ui/vue/button';
import DadsCombobox from '@dads-ui/vue/combobox';
import catalog from '../packages/core/catalog.json';

const modules = import.meta.glob<{ default: Component }>('./examples/*.vue');
const examples = catalog.components.flatMap(({ id, label, deprecated }) => {
  const load = modules[`./examples/${id}.vue`];
  return load ? [{ id, label, deprecated, load }] : [];
});
const id = new URLSearchParams(location.search).get('component');
const selected = examples.find((example) => example.id === id);
const Example = selected && defineAsyncComponent(selected.load);
const BreadcrumbExample = defineAsyncComponent(() => import('./examples/breadcrumb.vue'));

const offices = ['札幌', '東京', '大阪', '福岡'];
const office = shallowRef<string | null>(null);
const savedOffice = shallowRef<string | null>(null);
</script>

<template>
  <header class="border-t-6 border-t-dads-key-900 border-b border-b-dads-gray-200">
    <div
      class="mx-auto flex min-h-16 max-w-4xl flex-wrap items-center justify-between gap-x-5 px-6 py-3"
    >
      <strong>DADS 部品帳 <small class="font-normal">非公式</small></strong>
      <a class="text-dads-key-900 underline underline-offset-4" href="/">React の部品一覧へ</a>
    </div>
  </header>
  <div v-if="selected?.id === 'breadcrumb'" class="mx-auto max-w-4xl px-6 pt-6">
    <BreadcrumbExample trail-only />
  </div>
  <!-- The carousel needs 64rem of content width after the 3rem of horizontal padding. -->
  <main
    class="mx-auto px-6 py-10 text-dads-gray-900 sm:py-16"
    :class="selected?.id === 'carousel' ? 'max-w-[67rem]' : 'max-w-4xl'"
  >
    <p class="font-mono text-xs font-bold tracking-widest text-dads-key-900">
      COMPONENT FIELD GUIDE / VUE
    </p>
    <h1 class="mt-3 text-4xl font-bold">Vue の部品見本</h1>
    <nav aria-label="部品見本" class="mt-4">
      <ul class="flex flex-wrap gap-x-5 gap-y-2">
        <li>
          <a
            class="text-dads-key-900 underline underline-offset-4"
            href="/vue/"
            :aria-current="selected ? undefined : 'page'"
            >相談窓口の選択</a
          >
        </li>
        <li v-for="example in examples" :key="example.id">
          <a
            class="text-dads-key-900 underline underline-offset-4"
            :href="`?component=${example.id}`"
            :aria-current="example.id === selected?.id ? 'page' : undefined"
          >
            {{ example.label }}<small v-if="example.deprecated">（非推奨）</small>
          </a>
        </li>
      </ul>
    </nav>
    <Example v-if="Example" />
    <template v-else>
      <p class="mt-4">Vue 版のコンボボックスとボタンを使って、相談窓口を選んで保存できます。</p>
      <section aria-labelledby="example-title" class="mt-10 border-t-2 pt-6">
        <h2 id="example-title" class="text-2xl font-bold">相談窓口の選択</h2>
        <form class="mt-6 grid justify-items-start gap-5" @submit.prevent="savedOffice = office">
          <DadsCombobox
            v-model="office"
            name="office"
            mode="selection"
            label="窓口（必須）"
            :options="offices"
            required
          />
          <DadsButton type="submit">窓口を保存</DadsButton>
          <output>{{
            savedOffice ? `保存した窓口：${savedOffice}` : '窓口はまだ保存されていません。'
          }}</output>
          <DadsButtonLink href="#office-notes" variant="text" size="sm"
            >保存について</DadsButtonLink
          >
          <p id="office-notes">選んだ窓口はこのページにだけ保存されます。</p>
        </form>
      </section>
    </template>
  </main>
</template>
