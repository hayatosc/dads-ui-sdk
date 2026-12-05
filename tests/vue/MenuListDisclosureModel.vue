<script setup lang="ts">
import { ref } from 'vue';
import { MenuList, MenuListDisclosure } from '@dads-ui/vue/menu-list';

const expanded = ref(false);
</script>

<template>
  <h2 id="resource-heading">Resource branches</h2>
  <MenuList>
    <MenuListDisclosure
      id="topics-item"
      v-model:expanded="expanded"
      default-expanded
      aria-label="Topics"
    >
      <li>Topic details</li>
    </MenuListDisclosure>
    <MenuListDisclosure aria-labelledby="resource-heading" label="Resources">
      <li>Resource details</li>
    </MenuListDisclosure>
  </MenuList>
  <output>{{ expanded }}</output>
</template>
