<script setup lang="ts">
import { shallowRef } from 'vue';
import Checkbox from '@dads-ui/vue/checkbox';
import SearchBox from '@dads-ui/vue/search-box';

const scopeOptions = [
  { label: 'すべて', value: '' },
  { label: '手続き案内', value: 'guide' },
  { label: '申請書様式', value: 'form' },
  { label: 'よくある質問', value: 'faq' },
] as const;

const shortcutKeywords = ['転入届', 'マイナンバーカード', '住民票の写し', '児童手当'] as const;

const basicStatus = shallowRef('');
const detailQuery = shallowRef('');
const detailStatus = shallowRef('');

function onBasicSubmit(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const data = new FormData(event.currentTarget);
  const rawQuery = data.get('q');
  const keyword = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  const rawScope = data.get('scope');
  const scope = typeof rawScope === 'string' ? rawScope : '';
  const scopeLabel = scopeOptions.find((option) => option.value === scope)?.label ?? 'すべて';
  basicStatus.value = keyword
    ? `「${keyword}」（対象：${scopeLabel}）で検索しました。`
    : '検索キーワードを入力してください。';
}

function onDetailSubmit(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const data = new FormData(event.currentTarget);
  const rawQuery = data.get('q');
  const keyword = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  const onlineOnly = data.has('onlineOnly');
  detailStatus.value = keyword
    ? `「${keyword}」${onlineOnly ? '（オンライン申請可能のみ）' : ''}で検索しました。`
    : '検索キーワードを入力してください。';
}

function onSelectShortcut(keyword: string) {
  detailQuery.value = keyword;
  detailStatus.value = `「${keyword}」で検索しました。`;
}

function onDetailReset() {
  detailQuery.value = '';
  detailStatus.value = '';
}
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">基本（検索対象セレクト付き）</h2>
      <div class="space-y-3">
        <SearchBox
          aria-label="サイト内検索"
          label="サイト内検索"
          support-text="手続き名やキーワードを入力してください。"
          :scope="{ label: '検索対象', name: 'scope', defaultValue: '' }"
          @submit.prevent="onBasicSubmit"
        >
          <template #scope="{ initialValue }">
            <option
              v-for="option in scopeOptions"
              :key="option.value"
              :value="option.value"
              v-bind="option.value === initialValue ? { selected: true } : {}"
            >
              {{ option.label }}
            </option>
          </template>
        </SearchBox>
        <p v-if="basicStatus" class="text-sm text-dads-gray-700" role="status">
          {{ basicStatus }}
        </p>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">詳細検索・よくある検索キーワード付き</h2>
      <div class="space-y-3">
        <SearchBox
          v-model="detailQuery"
          aria-label="手続き・資料の詳細検索"
          label="手続き・資料を検索"
          support-text="条件を絞り込む場合は「詳細検索」を開いてください。"
          :scope="{ label: '検索対象', name: 'detail-scope', defaultValue: '' }"
          :shortcuts="{ keywords: shortcutKeywords }"
          @select-shortcut="onSelectShortcut"
          @submit.prevent="onDetailSubmit"
          @reset="onDetailReset"
        >
          <template #scope="{ initialValue }">
            <option
              v-for="option in scopeOptions"
              :key="option.value"
              :value="option.value"
              v-bind="option.value === initialValue ? { selected: true } : {}"
            >
              {{ option.label }}
            </option>
          </template>
          <template #detail>
            <Checkbox label="オンライン申請可能な手続きのみ" name="onlineOnly" />
          </template>
        </SearchBox>
        <p v-if="detailStatus" class="text-sm text-dads-gray-700" role="status">
          {{ detailStatus }}
        </p>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">検索対象セレクトなし</h2>
      <SearchBox
        aria-label="法令・規定の検索"
        label="法令・規定を検索"
        support-text="法令名または条文のキーワードを入力してください。"
        @submit.prevent
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">サイズ一覧</h2>
      <div class="space-y-4">
        <SearchBox
          aria-label="キーワード検索（大）"
          label="キーワード検索"
          block-size="lg"
          @submit.prevent
        />
        <SearchBox
          aria-label="キーワード検索（中）"
          label="キーワード検索"
          block-size="md"
          @submit.prevent
        />
        <SearchBox
          aria-label="キーワード検索（小）"
          label="キーワード検索"
          block-size="sm"
          @submit.prevent
        />
      </div>
    </section>
  </div>
</template>
