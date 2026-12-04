<script setup lang="ts">
import Heading from '@dads-ui/vue/heading';

const headingSizes = [64, 57, 45, 36, 32, 28, 24, 20, 18, 16] as const;
const headingRules = [8, 6, 4, 2] as const;
</script>

<template>
  <div class="space-y-8">
    <section aria-label="市民講座のご案内" class="space-y-4">
      <Heading level="h2" chip>
        <template #shoulder>令和八年度</template>
        市民講座のご案内
      </Heading>
      <Heading level="h3" :size="24" :rule="2">募集期間</Heading>
      <p>四月一日から四月三十日まで受け付けます。</p>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">全サイズ一覧（64〜16）</h2>
      <div class="space-y-4">
        <Heading v-for="size in headingSizes" :key="size" level="h3" :size="size">
          見出し {{ size }}
        </Heading>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">チップ付き</h2>
      <div class="space-y-4">
        <Heading level="h3" :size="36" chip>オンライン申請の手順（36）</Heading>
        <Heading level="h3" :size="28" chip>必要書類の確認（28）</Heading>
        <Heading level="h3" :size="24" chip>本人確認書類の例（24）</Heading>
        <Heading level="h3" :size="20" chip>お問い合わせ先（20）</Heading>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">下線付き</h2>
      <div class="space-y-6">
        <Heading v-for="rule in headingRules" :key="rule" level="h3" :size="28" :rule="rule">
          下線 {{ rule }}px の見出し
        </Heading>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">アイコン付き</h2>
      <div class="space-y-4">
        <Heading level="h3" :size="32">
          <template #icon>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM8.5 11v1.5h7V11h-7Zm0 3.5V16h7v-1.5h-7Zm0 3.5v1.5h4.5V18H8.5Z"
              />
            </svg>
          </template>
          申請書ダウンロード
        </Heading>
        <Heading level="h3" :size="24" :rule="2">
          <template #icon>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM8.5 11v1.5h7V11h-7Zm0 3.5V16h7v-1.5h-7Zm0 3.5v1.5h4.5V18H8.5Z"
              />
            </svg>
          </template>
          様式一覧と記入例
        </Heading>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">ショルダーテキスト付き</h2>
      <div class="space-y-6">
        <Heading level="h3" :size="36">
          <template #shoulder>住民手続きガイド</template>
          転入・転出の届出
        </Heading>
        <Heading level="h3" :size="32" chip>
          <template #shoulder>子育て支援</template>
          児童手当の認定請求
        </Heading>
        <Heading level="h3" :size="28" :rule="4">
          <template #shoulder>税務・納付</template>
          電子納税の利用方法
        </Heading>
        <Heading level="h3" :size="24">
          <template #shoulder>書式案内</template>
          <template #icon>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM8.5 11v1.5h7V11h-7Zm0 3.5V16h7v-1.5h-7Zm0 3.5v1.5h4.5V18H8.5Z"
              />
            </svg>
          </template>
          委任状の作成方法
        </Heading>
      </div>
    </section>
  </div>
</template>
