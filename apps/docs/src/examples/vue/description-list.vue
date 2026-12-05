<script setup lang="ts">
import {
  DescriptionList as DadsDescriptionList,
  DescriptionListItem,
} from '@dads-ui/vue/description-list';
</script>

<template>
  <DadsDescriptionList marker="bullet">
    <DescriptionListItem>
      <template #term>受付時間</template>
      平日の午前9時から午後5時まで
    </DescriptionListItem>
    <DescriptionListItem>
      <template #term>受付場所</template>
      市民センターの総合窓口
    </DescriptionListItem>
  </DadsDescriptionList>
</template>
