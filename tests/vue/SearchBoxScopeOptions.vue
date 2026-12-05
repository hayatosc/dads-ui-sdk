<script setup lang="ts">
import { SearchBox } from '@dads-ui/vue/search-box';

defineProps<{
  selection: 'value' | 'defaultValue';
  useInitialValue: boolean;
  choices: readonly string[];
  scopeValue: string;
  onScopeChange?: ((event: Event) => void) | undefined;
}>();
</script>

<template>
  <SearchBox
    label="Search"
    :scope="{
      label: 'Scope',
      name: 'scope',
      [selection]: scopeValue,
      ...(onScopeChange ? { onChange: onScopeChange } : {}),
    }"
  >
    <template #scope="{ initialValue }">
      <option
        v-for="choice in choices"
        :key="choice"
        :value="choice"
        v-bind="useInitialValue && choice === initialValue ? { selected: true } : {}"
      >
        {{ choice }}
      </option>
    </template>
  </SearchBox>
</template>
