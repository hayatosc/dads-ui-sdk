<script setup lang="ts">
import { Divider } from '@dads-ui/vue/divider';

const dividerColors = [
  { value: 'solid-gray-420', label: '薄いグレー' },
  { value: 'solid-gray-536', label: '濃いグレー' },
  { value: 'black', label: 'ブラック' },
] as const;
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-4">
      <h2 class="text-base font-bold text-solid-gray-800">カラー</h2>
      <div class="space-y-4">
        <div v-for="color in dividerColors" :key="color.value" class="space-y-1">
          <p class="text-sm text-solid-gray-700">{{ color.label }}</p>
          <Divider :color="color.value" />
        </div>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-solid-gray-800">太さと破線</h2>
      <div class="space-y-4">
        <div class="space-y-1">
          <p class="text-sm text-solid-gray-700">実線・太さ 2px</p>
          <Divider line-style="solid" :width="2" />
        </div>
        <div class="space-y-1">
          <p class="text-sm text-solid-gray-700">実線・太さ 4px</p>
          <Divider line-style="solid" :width="4" />
        </div>
        <div class="space-y-1">
          <p class="text-sm text-solid-gray-700">破線</p>
          <Divider line-style="dashed" />
        </div>
      </div>
    </section>
  </div>
</template>
