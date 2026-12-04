<script setup lang="ts">
import { shallowRef } from 'vue';
import DadsButton from '@dads-ui/vue/button';
import ChipTag from '@dads-ui/vue/chip-tag';

const initialFilters = ['東京都', 'オンライン申請可', 'マイナンバーカード対応', '手数料無料'];
const initialCategories = ['住民票・戸籍', '子育て支援', '防災情報'];
const initialCustomLabels = ['2026年度', 'PDF形式'];

const filters = shallowRef([...initialFilters]);
const categories = shallowRef([...initialCategories]);
const customLabels = shallowRef([...initialCustomLabels]);

function removeFilter(item: string) {
  filters.value = filters.value.filter((v) => v !== item);
}

function removeCategory(item: string) {
  categories.value = categories.value.filter((v) => v !== item);
}

function removeCustomLabel(item: string) {
  customLabels.value = customLabels.value.filter((v) => v !== item);
}
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">基本（絞り込み条件の解除）</h2>
      <div class="flex flex-wrap items-center gap-3">
        <ChipTag v-for="item in filters" :key="item" :label="item" @remove="removeFilter(item)" />
        <DadsButton
          v-if="filters.length < initialFilters.length"
          variant="text"
          size="sm"
          @click="filters = [...initialFilters]"
        >
          条件を元に戻す
        </DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">アイコン付き</h2>
      <div class="flex flex-wrap items-center gap-3">
        <ChipTag
          v-for="item in categories"
          :key="item"
          :label="item"
          @remove="removeCategory(item)"
        >
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M20 13.5 11.5 22 2 12.5V4h8.5L20 13.5ZM7.5 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </template>
        </ChipTag>
        <DadsButton
          v-if="categories.length < initialCategories.length"
          variant="text"
          size="sm"
          @click="categories = [...initialCategories]"
        >
          条件を元に戻す
        </DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">カスタム解除ラベル</h2>
      <div class="flex flex-wrap items-center gap-3">
        <ChipTag
          v-for="item in customLabels"
          :key="item"
          :label="item"
          :remove-label="`絞り込み条件「${item}」を解除`"
          @remove="removeCustomLabel(item)"
        />
        <DadsButton
          v-if="customLabels.length < initialCustomLabels.length"
          variant="text"
          size="sm"
          @click="customLabels = [...initialCustomLabels]"
        >
          条件を元に戻す
        </DadsButton>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効状態</h2>
      <div class="flex flex-wrap items-center gap-3">
        <ChipTag label="固定条件" aria-disabled="true" />
        <ChipTag label="システム指定条件" disabled />
      </div>
    </section>
  </div>
</template>
