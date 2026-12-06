<script setup lang="ts">
import { Heading as DadsHeading } from '@dads-ui/vue/heading';
</script>

<template>
  <section aria-labelledby="course-title" class="mt-10 grid gap-4">
    <DadsHeading id="course-title" level="h2" chip>
      <template #shoulder>令和八年度</template>
      市民講座のご案内
    </DadsHeading>
    <DadsHeading level="h3" :size="24" :rule="2">募集期間</DadsHeading>
    <p>四月一日から四月三十日まで受け付けます。</p>
  </section>
</template>
