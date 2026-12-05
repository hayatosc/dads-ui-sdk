<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import { ProgressIndicator } from '@dads-ui/vue/progress-indicator';

const readings = [null, 10, 20, 30, 40, 50, 99.6, 99.8, 99.9, 100];
const reading = ref<number | ''>(99.6);
const step = ref(0);
const active = computed(() => step.value > 0 && step.value <= readings.length);
const readingId = useId();
const previewId = useId();

watch(active, (running, _, onCleanup) => {
  if (!running) return;
  const timer = setInterval(() => step.value++, 800);
  onCleanup(() => clearInterval(timer));
});
</script>

<template>
  <section class="grid gap-4">
    <h2>読み込み進捗のデモ</h2>
    <figure>
      <figcaption>
        小数の進捗率は表示上のみ四捨五入します。空欄にすると進捗率は不明になります。
      </figcaption>
      <label :for="readingId">進捗率（%）</label>
      <input :id="readingId" v-model="reading" type="number" step="any" />
      <ProgressIndicator label="資料の準備中" :value="reading === '' ? null : reading" />
    </figure>
    <p>8秒間の読み込みを再現します。</p>
    <p>
      <button type="button" :disabled="active" @click="step = 1">読み込みを試す</button>
    </p>
    <ProgressIndicator
      :id="previewId"
      label="読み込み中"
      :active="active"
      intent="explicit"
      kind="linear"
      layout="stacked-underlay"
      :value="readings[step - 1] ?? null"
    />
    <section
      aria-label="読み込み結果"
      :aria-busy="active"
      :aria-describedby="active ? previewId : undefined"
    >
      <p v-if="step > readings.length">デモが終了しました。</p>
    </section>
  </section>
</template>
