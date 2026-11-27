<script setup lang="ts">
import DescriptionList, { DescriptionListItem } from '@dads-ui/vue/description-list';
</script>

<template>
  <DescriptionList marker="bullet">
    <DescriptionListItem>
      <template #term>受付時間</template>
      平日の午前9時から午後5時まで
    </DescriptionListItem>
    <DescriptionListItem>
      <template #term>受付場所</template>
      市民センターの総合窓口
    </DescriptionListItem>
  </DescriptionList>
</template>
