<script setup lang="ts">
import Divider from '@dads-ui/vue/divider';

const dividerColors = [
  { value: 'solid-gray-420', label: 'solid-gray-420' },
  { value: 'solid-gray-536', label: 'solid-gray-536' },
  { value: 'black', label: 'black' },
] as const;

const dividerWidths = [1, 2, 3, 4] as const;
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">実線</h2>
      <div v-for="color in dividerColors" :key="`solid-${color.value}`" class="space-y-3">
        <h3 class="text-sm font-bold text-dads-gray-700">{{ color.label }}</h3>
        <div
          v-for="width in dividerWidths"
          :key="`solid-${color.value}-${width}`"
          class="space-y-1"
        >
          <p class="text-sm text-dads-gray-700">太さ {{ width }}px</p>
          <Divider :color="color.value" line-style="solid" :width="width" />
        </div>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">破線</h2>
      <div v-for="color in dividerColors" :key="`dashed-${color.value}`" class="space-y-3">
        <h3 class="text-sm font-bold text-dads-gray-700">{{ color.label }}</h3>
        <div
          v-for="width in dividerWidths"
          :key="`dashed-${color.value}-${width}`"
          class="space-y-1"
        >
          <p class="text-sm text-dads-gray-700">太さ {{ width }}px</p>
          <Divider :color="color.value" line-style="dashed" :width="width" />
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">装飾用と文章間の区切り</h2>
      <div class="space-y-4">
        <p>午前中は総合窓口にて転入・転出届および各種証明書の発行手続きを受け付けています。</p>
        <Divider />
        <p>
          午後は予約制の個別相談を実施しています。下の区切り線は支援技術に読み上げられない装飾用です。
        </p>
        <Divider decorative color="solid-gray-536" line-style="dashed" :width="2" />
        <p>相談の予約は前営業日の 16:00 までにお申し込みください。</p>
      </div>
    </section>
  </div>
</template>
