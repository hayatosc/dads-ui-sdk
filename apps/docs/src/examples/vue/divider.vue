<script setup lang="ts">
import { Divider as DadsDivider } from '@dads-ui/vue/divider';
</script>

<template>
  <div class="grid max-w-xl gap-4">
    <p>午前は受付で手続きをご案内します。</p>
    <DadsDivider />
    <h2>午後の相談会</h2>
    <DadsDivider decorative :width="2" line-style="dashed" />
    <p>午後は個別の相談をお受けします。</p>
  </div>
</template>
